import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('solicitudes_gestiones')
export class SolicitudGestionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha: Date;

  @Column({ type: 'integer', nullable: true })
  periodo_id: number | null;

  @Column({ type: 'integer' })
  tipo_id: number;

  @Column({ type: 'integer' })
  tipo_contacto_id: number;

  @Column({ type: 'integer' })
  resultado_id: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  medio: string | null;

  @Column({ type: 'boolean', default: false })
  agendo_cita: boolean;

  @Column({ type: 'integer' })
  solicitud_id: number;

  @Column({ type: 'integer', nullable: true })
  cita_id: number | null;

  @Column({ type: 'text' })
  gestion: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @Column({ type: 'integer' })
  usuario_id: number;
}
