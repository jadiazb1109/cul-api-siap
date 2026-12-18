import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('solicitudes_asesorias')
export class SolicitudAsesoriaEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp' })
  fecha: Date;

  @Column({ type: 'integer' })
  periodo_id: number;

  @Column({ type: 'integer', nullable: true })
  prioridad_id: number | null;

  @Column({ type: 'integer', nullable: true })
  motivo_id: number | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  motivo_descripcion: string | null;

  @Column({ type: 'integer', nullable: true })
  estado_id: number | null;

  @Column({ type: 'integer', nullable: true })
  profesional_id: number | null;

  @Column({ type: 'integer', nullable: true })
  expediente_id: number | null;

  @Column({ type: 'integer' })
  tipo_solicitud_id: number;

  @Column({ type: 'integer', nullable: true })
  tipo_remision_id: number | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  remitente_nombre: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  remitente_cargo: string | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  remitente_correo: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  remitente_telefono: string | null;

  @Column({ type: 'integer' })
  poblacion_id: number;

  @Column({ type: 'integer', nullable: true })
  programa_id: number | null;

  @Column({ type: 'integer', nullable: true })
  departamento_id: number | null;

  @Column({ type: 'varchar', length: 180 })
  nombre_completo: string;

  @Column({ type: 'integer', nullable: true })
  tipo_identificacion_id: number | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  numero_identificacion: string | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  correo: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  telefono: string | null;

  @Column({ type: 'text' })
  observaciones: string;

  @Column({ type: 'boolean' })
  acepta_tratamiento_datos: boolean;

  @Column({ type: 'boolean', default: false })
  acepta_consentimiento: boolean;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}
