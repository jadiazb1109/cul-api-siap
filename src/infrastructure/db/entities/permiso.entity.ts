import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { PaginaEntity } from './pagina.entity';

@Entity('permisos')
@Unique('uq_permisos_pagina_codigo', ['pagina_id', 'codigo'])
export class PermisoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  pagina_id: number;

  @ManyToOne(() => PaginaEntity, { onUpdate: 'CASCADE', onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'pagina_id' })
  pagina: PaginaEntity;

  @Column({ type: 'varchar', length: 100 })
  codigo: string;

  @Column({ type: 'varchar', length: 255 })
  descripcion: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
