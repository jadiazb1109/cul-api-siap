import { Injectable } from '@nestjs/common';
import { DataSource, EntityTarget, Repository } from 'typeorm';
import { RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { CatalogoGestionEntity, ResultadoGestionEntity, TipoContactoEntity, TipoGestionEntity } from '../infrastructure/db/entities/catalogos-gestion.entity';
import { CatalogoGestionDto, ResultadoGestionDto } from '../routes/dto/catalogos-gestion.dto';

@Injectable()
export class CatalogosGestionUseCase {
  constructor(private readonly dataSource: DataSource) {}

  private repository<T extends CatalogoGestionEntity>(entity: EntityTarget<T>): Repository<T> {
    return this.dataSource.getRepository(entity);
  }

  async opcionesGestion() {
    const seleccionar = { id: true, descripcion: true } as const;
    const [tipos, contactos, resultados] = await Promise.all([
      this.dataSource.getRepository(TipoGestionEntity).find({ select: seleccionar, where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      this.dataSource.getRepository(TipoContactoEntity).find({ select: seleccionar, where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
      this.dataSource.getRepository(ResultadoGestionEntity).find({ select: seleccionar, where: { activo: true }, order: { descripcion: 'ASC', id: 'ASC' } }),
    ]);
    return { tipos, contactos, resultados };
  }

  listar<T extends CatalogoGestionEntity>(entity: EntityTarget<T>, activos = false): Promise<T[]> {
    const query = this.repository(entity).createQueryBuilder('catalogo')
      .orderBy('catalogo.descripcion', 'ASC')
      .addOrderBy('catalogo.id', 'ASC');
    if (activos) query.where('catalogo.activo = :activo', { activo: true });
    return query.getMany();
  }

  async buscar<T extends CatalogoGestionEntity>(entity: EntityTarget<T>, id: number): Promise<T> {
    const registro = await this.repository(entity).createQueryBuilder('catalogo')
      .where('catalogo.id = :id', { id }).getOne();
    if (!registro) throw new RecursoNoEncontradoError('Registro de catálogo no encontrado');
    return registro;
  }

  private asignarDatos(registro: CatalogoGestionEntity, datos: CatalogoGestionDto | ResultadoGestionDto): void {
    registro.descripcion = datos.descripcion;
    if (datos.activo !== undefined) registro.activo = datos.activo;
    if (registro instanceof ResultadoGestionEntity && 'gestion' in datos && datos.gestion !== undefined) {
      registro.gestion = datos.gestion;
    }
  }

  crear<T extends CatalogoGestionEntity>(entity: EntityTarget<T>, datos: CatalogoGestionDto | ResultadoGestionDto): Promise<T> {
    const repository = this.repository(entity);
    const registro = repository.create();
    this.asignarDatos(registro, datos);
    return repository.save(registro);
  }

  async actualizar<T extends CatalogoGestionEntity>(entity: EntityTarget<T>, id: number, datos: CatalogoGestionDto | ResultadoGestionDto): Promise<T> {
    const repository = this.repository(entity);
    const registro = await this.buscar(entity, id);
    this.asignarDatos(registro, datos);
    return repository.save(registro);
  }
}
