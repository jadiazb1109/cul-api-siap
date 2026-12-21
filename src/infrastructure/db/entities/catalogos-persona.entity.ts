import { Entity } from 'typeorm';
import { CatalogoGestionEntity } from './catalogos-gestion.entity';

@Entity('m_estados_civil')
export class EstadoCivilEntity extends CatalogoGestionEntity {}

@Entity('m_generos')
export class GeneroEntity extends CatalogoGestionEntity {}

@Entity('m_parentescos')
export class ParentescoEntity extends CatalogoGestionEntity {}
