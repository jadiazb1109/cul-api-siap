import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('solicitudes_documentos')
export class SolicitudDocumentoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  solicitud_id: number;

  @Column({ type: 'integer' })
  documento_id: number;
}
