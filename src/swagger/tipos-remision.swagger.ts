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

const tipoRemisionSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: 'Remision interna' },
    activo: { type: 'boolean', example: true },
  },
};

const tipoRemisionInputSchema = {
  type: 'object' as const,
  required: ['descripcion'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string', minLength: 1, maxLength: 255, example: 'Remision interna' },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del tipo de remision',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiTiposRemision = () => ApiTags('Tipos de remision');

export const ApiListarTiposRemision = () => applyDecorators(
  ApiOperation({ summary: 'Listar tipos de remision' }),
  ApiOkResponse({ description: 'Tipos de remision ordenados por descripción ascendente', schema: { type: 'array', items: tipoRemisionSchema } }),
);

export const ApiListarTiposRemisionActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar tipos de remision activos' }),
  ApiOkResponse({ description: 'Tipos de remision activos ordenados por descripción ascendente', schema: { type: 'array', items: tipoRemisionSchema } }),
);

export const ApiBuscarTipoRemision = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un tipo de remision' }),
  idParam(),
  ApiOkResponse({ description: 'Tipo de remision encontrado', schema: tipoRemisionSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Tipo de remision no encontrado' }),
);

export const ApiCrearTipoRemision = () => applyDecorators(
  ApiOperation({ summary: 'Crear un tipo de remision' }),
  ApiBody({ schema: tipoRemisionInputSchema }),
  ApiCreatedResponse({ description: 'Tipo de remision creado', schema: tipoRemisionSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
  ApiConflictResponse({ description: 'La descripcion ya existe' }),
);

export const ApiActualizarTipoRemision = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un tipo de remision' }),
  idParam(),
  ApiBody({ schema: tipoRemisionInputSchema }),
  ApiOkResponse({ description: 'Tipo de remision actualizado', schema: tipoRemisionSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiNotFoundResponse({ description: 'Tipo de remision no encontrado' }),
  ApiConflictResponse({ description: 'La descripcion ya existe' }),
);
