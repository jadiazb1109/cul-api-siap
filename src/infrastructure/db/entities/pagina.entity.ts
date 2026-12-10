import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('paginas')
export class PaginaEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  titulo: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  ruta: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
