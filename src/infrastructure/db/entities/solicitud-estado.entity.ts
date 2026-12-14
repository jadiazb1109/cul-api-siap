import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('solicitudes_estados')
export class SolicitudEstadoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp' })
  fecha: Date;

  @Column({ type: 'integer' })
  solicitud_id: number;

  @Column({ type: 'integer', nullable: true })
  estado_id: number | null;

  @Column({ type: 'integer' })
  usuario_id: number;
}
