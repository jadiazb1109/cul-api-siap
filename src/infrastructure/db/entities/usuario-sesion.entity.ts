import { CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Column } from 'typeorm';
import { UsuarioEntity } from './usuario.entity';

@Entity('usuarios_sesiones')
export class UsuarioSesionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  id_usuario: number;

  @ManyToOne(() => UsuarioEntity, { onUpdate: 'CASCADE', onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'id_usuario' })
  usuario: UsuarioEntity;

  @CreateDateColumn({ type: 'timestamp' })
  fecha: Date;

  @Column({ type: 'varchar', length: 255 })
  ip: string;

  @Column({ type: 'varchar', length: 500 })
  token: string;

  @Column({ type: 'boolean', default: true })
  activa: boolean;
}
