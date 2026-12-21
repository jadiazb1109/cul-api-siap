import { MigrationInterface, QueryRunner } from 'typeorm';

export class OrigenCitasPorGestion1823000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      LOCK TABLE gestiones, citas, solicitudes_gestiones, expedientes_gestiones,
        solicitudes_citas, expedientes_citas IN ACCESS EXCLUSIVE MODE
    `);
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM citas c
          WHERE (SELECT COUNT(*) FROM solicitudes_gestiones sg WHERE sg.gestion_id = c.gestion_id)
              + (SELECT COUNT(*) FROM expedientes_gestiones eg WHERE eg.gestion_id = c.gestion_id) <> 1
            OR (SELECT COUNT(*) FROM solicitudes_citas sc
                JOIN solicitudes_gestiones sg ON sg.solicitud_id = sc.solicitud_id AND sg.gestion_id = c.gestion_id
                WHERE sc.cita_id = c.id AND sc.gestion_id = c.gestion_id)
              + (SELECT COUNT(*) FROM expedientes_citas ec
                JOIN expedientes_gestiones eg ON eg.expediente_id = ec.expediente_id AND eg.gestion_id = c.gestion_id
                WHERE ec.cita_id = c.id AND ec.gestion_id = c.gestion_id) <> 1
        ) THEN
          RAISE EXCEPTION 'Una cita no tiene un único origen coincidente con su gestión; revise sus vínculos antes de migrar';
        END IF;
      END $$
    `);
    await queryRunner.query(`
      DROP TABLE solicitudes_citas;
      DROP TABLE expedientes_citas;
      ALTER TABLE expedientes_gestiones DROP COLUMN id_anterior
    `);
    await queryRunner.query(`
      CREATE FUNCTION validar_origen_cita() RETURNS trigger AS $$
      DECLARE total BIGINT;
      BEGIN
        PERFORM 1 FROM gestiones WHERE id = NEW.gestion_id FOR UPDATE;
        SELECT (SELECT COUNT(*) FROM solicitudes_gestiones WHERE gestion_id = NEW.gestion_id)
             + (SELECT COUNT(*) FROM expedientes_gestiones WHERE gestion_id = NEW.gestion_id)
          INTO total;
        IF total <> 1 THEN
          RAISE EXCEPTION 'La gestión que origina una cita debe pertenecer a una única solicitud o expediente';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
      CREATE TRIGGER validar_origen_cita
        BEFORE INSERT OR UPDATE OF gestion_id ON citas
        FOR EACH ROW EXECUTE FUNCTION validar_origen_cita()
    `);
    await queryRunner.query(`
      CREATE FUNCTION validar_vinculo_gestion_con_cita() RETURNS trigger AS $$
      DECLARE tiene_cita BOOLEAN;
      BEGIN
        IF TG_OP = 'UPDATE' AND NEW.gestion_id = OLD.gestion_id
           AND to_jsonb(NEW) = to_jsonb(OLD) THEN
          RETURN NEW;
        END IF;
        IF TG_OP = 'UPDATE' THEN
          PERFORM 1 FROM gestiones WHERE id IN (OLD.gestion_id, NEW.gestion_id) ORDER BY id FOR UPDATE;
        ELSIF TG_OP = 'DELETE' THEN
          PERFORM 1 FROM gestiones WHERE id = OLD.gestion_id FOR UPDATE;
        ELSE
          PERFORM 1 FROM gestiones WHERE id = NEW.gestion_id FOR UPDATE;
        END IF;
        IF TG_OP IN ('UPDATE', 'DELETE') THEN
          SELECT EXISTS (SELECT 1 FROM citas WHERE gestion_id = OLD.gestion_id) INTO tiene_cita;
          IF tiene_cita THEN
            RAISE EXCEPTION 'No se puede modificar o quitar el origen de una gestión que tiene una cita';
          END IF;
        END IF;
        IF TG_OP IN ('INSERT', 'UPDATE') THEN
          SELECT EXISTS (SELECT 1 FROM citas WHERE gestion_id = NEW.gestion_id) INTO tiene_cita;
          IF tiene_cita THEN
            RAISE EXCEPTION 'Una gestión que origina una cita no puede vincularse a otro registro';
          END IF;
          RETURN NEW;
        END IF;
        RETURN OLD;
      END;
      $$ LANGUAGE plpgsql;
      CREATE TRIGGER validar_solicitud_gestion_con_cita
        BEFORE INSERT OR UPDATE OR DELETE ON solicitudes_gestiones
        FOR EACH ROW EXECUTE FUNCTION validar_vinculo_gestion_con_cita();
      CREATE TRIGGER validar_expediente_gestion_con_cita
        BEFORE INSERT OR UPDATE OR DELETE ON expedientes_gestiones
        FOR EACH ROW EXECUTE FUNCTION validar_vinculo_gestion_con_cita()
    `);
  }

  async down(): Promise<void> {
    throw new Error('Esta migración no se puede revertir automáticamente sin reconstruir los vínculos de citas.');
  }
}
