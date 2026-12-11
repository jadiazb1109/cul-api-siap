import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

const tipoIdentificacionSchema = {
  type: 'object' as const,
  required: ['id', 'abreviatura', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    abreviatura: { type: 'string', maxLength: 10, example: 'CC' },
    descripcion: { type: 'string', maxLength: 255, example: 'Cedula de ciudadania' },
    activo: { type: 'boolean', example: true },
  },
};

const tipoIdentificacionInputSchema = {
  type: 'object' as const,
  required: ['abreviatura', 'descripcion'],
  additionalProperties: false,
  properties: {
    abreviatura: { type: 'string', minLength: 1, maxLength: 10, example: 'CC' },
    descripcion: { type: 'string', minLength: 1, maxLength: 255, example: 'Cedula de ciudadania' },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del tipo de identificacion',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiTiposIdentificacion = () => ApiTags('Tipos de identificacion');

export const ApiListarTiposIdentificacion = () => applyDecorators(
  ApiOperation({ summary: 'Listar tipos de identificacion' }),
  ApiOkResponse({ description: 'Tipos de identificacion ordenados por descripción ascendente', schema: { type: 'array', items: tipoIdentificacionSchema } }),
);

export const ApiListarTiposIdentificacionActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar tipos de identificacion activos' }),
  ApiOkResponse({ description: 'Tipos activos ordenados por descripción ascendente', schema: { type: 'array', items: tipoIdentificacionSchema } }),
);

export const ApiBuscarTipoIdentificacion = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un tipo de identificacion' }),
  idParam(),
  ApiOkResponse({ description: 'Tipo encontrado', schema: tipoIdentificacionSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Tipo de identificacion no encontrado' }),
);

export const ApiCrearTipoIdentificacion = () => applyDecorators(
  ApiOperation({ summary: 'Crear un tipo de identificacion' }),
  ApiBody({ schema: tipoIdentificacionInputSchema }),
  ApiCreatedResponse({ description: 'Tipo creado', schema: tipoIdentificacionSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
  ApiConflictResponse({ description: 'La abreviatura o descripcion ya existe' }),
);

export const ApiActualizarTipoIdentificacion = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un tipo de identificacion' }),
  idParam(),
  ApiBody({ schema: tipoIdentificacionInputSchema }),
  ApiOkResponse({ description: 'Tipo actualizado', schema: tipoIdentificacionSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiNotFoundResponse({ description: 'Tipo de identificacion no encontrado' }),
  ApiConflictResponse({ description: 'La abreviatura o descripcion ya existe' }),
);
