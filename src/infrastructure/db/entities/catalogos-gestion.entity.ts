import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export abstract class CatalogoGestionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  descripcion: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}

@Entity('m_gestiones_tipos')
export class TipoGestionEntity extends CatalogoGestionEntity {}

@Entity('m_gestiones_tipos_contacto')
export class TipoContactoEntity extends CatalogoGestionEntity {}

@Entity('m_gestiones_resultados')
export class ResultadoGestionEntity extends CatalogoGestionEntity {
  @Column({ type: 'boolean', default: true })
  gestion: boolean;
}

@Entity('m_estados_cita')
export class EstadoCitaEntity extends CatalogoGestionEntity {}

@Entity('m_estados_expediente')
export class EstadoExpedienteEntity extends CatalogoGestionEntity {}

@Entity('m_estados_sesiones_csp')
export class EstadoSesionCspEntity extends CatalogoGestionEntity {}
