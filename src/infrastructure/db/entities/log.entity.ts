import { CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Column } from 'typeorm';
import { UsuarioEntity } from './usuario.entity';

@Entity('logs')
export class LogEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer', nullable: true })
  usuario_id: number | null;

  @ManyToOne(() => UsuarioEntity, { nullable: true, onUpdate: 'CASCADE', onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'usuario_id' })
  usuario: UsuarioEntity | null;

  @Column({ type: 'varchar', length: 12 })
  method: string;

  @Column({ type: 'varchar', length: 255 })
  path: string;

  @Column({ type: 'integer' })
  status_code: number;

  @Column({ type: 'text', nullable: true })
  request_body: string | null;

  @Column({ type: 'text', nullable: true })
  response_body: string | null;

  @Column({ type: 'text', nullable: true })
  error_body: string | null;

  @Column({ type: 'varchar', length: 64 })
  ip_address: string;

  @Column({ type: 'varchar', length: 255 })
  user_agent: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
