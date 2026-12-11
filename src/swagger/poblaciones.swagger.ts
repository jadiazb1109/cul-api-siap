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

const poblacionSchema = {
  type: 'object' as const,
  required: ['id', 'categoria', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    categoria: { type: 'string', enum: ['PROGRAMA', 'DEPARTAMENTO'], example: 'PROGRAMA' },
    descripcion: { type: 'string', example: 'Psicologia' },
    activo: { type: 'boolean', example: true },
  },
};

const poblacionInputSchema = {
  type: 'object' as const,
  required: ['categoria', 'descripcion'],
  additionalProperties: false,
  properties: {
    categoria: { type: 'string', enum: ['PROGRAMA', 'DEPARTAMENTO'], example: 'PROGRAMA' },
    descripcion: { type: 'string', minLength: 1, maxLength: 255, example: 'Psicologia' },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador de la poblacion',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiPoblaciones = () => ApiTags('Poblaciones');

export const ApiListarPoblaciones = () => applyDecorators(
  ApiOperation({ summary: 'Listar poblaciones' }),
  ApiOkResponse({ description: 'Poblaciones ordenadas por descripción ascendente', schema: { type: 'array', items: poblacionSchema } }),
);

export const ApiListarPoblacionesActivas = () => applyDecorators(
  ApiOperation({ summary: 'Listar poblaciones activas' }),
  ApiOkResponse({ description: 'Poblaciones activas ordenadas por descripción ascendente', schema: { type: 'array', items: poblacionSchema } }),
);

export const ApiBuscarPoblacion = () => applyDecorators(
  ApiOperation({ summary: 'Consultar una poblacion' }),
  idParam(),
  ApiOkResponse({ description: 'Poblacion encontrada', schema: poblacionSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Poblacion no encontrada' }),
);

export const ApiCrearPoblacion = () => applyDecorators(
  ApiOperation({ summary: 'Crear una poblacion' }),
  ApiBody({ schema: poblacionInputSchema }),
  ApiCreatedResponse({ description: 'Poblacion creada', schema: poblacionSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
  ApiConflictResponse({ description: 'La descripción ya existe en la categoría, sin distinguir mayúsculas ni espacios en los extremos' }),
);

export const ApiActualizarPoblacion = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar una poblacion' }),
  idParam(),
  ApiBody({ schema: poblacionInputSchema }),
  ApiOkResponse({ description: 'Poblacion actualizada', schema: poblacionSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiConflictResponse({ description: 'La descripción ya existe en la categoría, sin distinguir mayúsculas ni espacios en los extremos' }),
  ApiNotFoundResponse({ description: 'Poblacion no encontrada' }),
);
