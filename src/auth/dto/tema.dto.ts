import { IsIn, IsString } from 'class-validator';

export const TEMAS_DEVEXTREME = [
  'light', 'carmine', 'softblue', 'greenmist', 'dark', 'darkmoon', 'darkviolet', 'contrast',
  'material-blue-light', 'material-blue-dark', 'material-lime-light', 'material-lime-dark',
  'material-orange-light', 'material-orange-dark', 'material-purple-light', 'material-purple-dark',
  'material-teal-light', 'material-teal-dark', 'fluent-light', 'fluent-blue-dark',
  'fluent-saas-light', 'fluent-saas-dark',
];

export class TemaDto {
  @IsString()
  @IsIn(TEMAS_DEVEXTREME, { message: 'Seleccione un estilo disponible.' })
  tema_dx: string;
}
