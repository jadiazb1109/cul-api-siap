import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { RolEntity } from './rol.entity';
import { UsuarioEntity } from './usuario.entity';

@Entity('usuarios_roles')
@Unique('uq_usuarios_roles', ['usuario_id', 'rol_id'])
export class UsuarioRolEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  usuario_id: number;

  @ManyToOne(() => UsuarioEntity, { onUpdate: 'CASCADE', onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'usuario_id' })
  usuario: UsuarioEntity;

  @Column({ type: 'integer' })
  rol_id: number;

  @ManyToOne(() => RolEntity, { onUpdate: 'CASCADE', onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'rol_id' })
  rol: RolEntity;
}
