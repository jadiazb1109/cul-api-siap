import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { PermisoEntity } from './permiso.entity';
import { RolEntity } from './rol.entity';

@Entity('roles_permisos')
@Unique('uq_roles_permisos', ['rol_id', 'permiso_id'])
export class RolPermisoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  rol_id: number;

  @ManyToOne(() => RolEntity, { onUpdate: 'CASCADE', onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'rol_id' })
  rol: RolEntity;

  @Column({ type: 'integer' })
  permiso_id: number;

  @ManyToOne(() => PermisoEntity, { onUpdate: 'CASCADE', onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'permiso_id' })
  permiso: PermisoEntity;
}
