import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('solicitudes_documentos')
export class SolicitudDocumentoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp' })
  fecha: Date;

  @Column({ type: 'integer' })
  tipo_id: number;

  @Column({ type: 'integer' })
  id_solicitud: number;

  @Column({ type: 'varchar', length: 500 })
  descripcion: string;

  @Column({ type: 'varchar', length: 500 })
  ruta: string;

  @Column({ type: 'varchar', length: 500 })
  nombre_cargado: string;

  @Column({ type: 'varchar', length: 500 })
  nombre_generado: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
