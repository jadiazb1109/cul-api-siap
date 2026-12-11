import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

const prioridadSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: 'Alta' },
    activo: { type: 'boolean', example: true },
  },
};

const prioridadInputSchema = {
  type: 'object' as const,
  required: ['descripcion'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string', minLength: 1, maxLength: 255, example: 'Alta' },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador de la prioridad',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiPrioridades = () => ApiTags('Prioridades');

export const ApiListarPrioridades = () => applyDecorators(
  ApiOperation({ summary: 'Listar prioridades' }),
  ApiOkResponse({ description: 'Prioridades ordenadas por descripción ascendente', schema: { type: 'array', items: prioridadSchema } }),
);

export const ApiListarPrioridadesActivas = () => applyDecorators(
  ApiOperation({ summary: 'Listar prioridades activas' }),
  ApiOkResponse({ description: 'Prioridades activas ordenadas por descripción ascendente', schema: { type: 'array', items: prioridadSchema } }),
);

export const ApiBuscarPrioridad = () => applyDecorators(
  ApiOperation({ summary: 'Consultar una prioridad' }),
  idParam(),
  ApiOkResponse({ description: 'Prioridad encontrada', schema: prioridadSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Prioridad no encontrada' }),
);

export const ApiCrearPrioridad = () => applyDecorators(
  ApiOperation({ summary: 'Crear una prioridad' }),
  ApiBody({ schema: prioridadInputSchema }),
  ApiCreatedResponse({ description: 'Prioridad creada', schema: prioridadSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
);

export const ApiActualizarPrioridad = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar una prioridad' }),
  idParam(),
  ApiBody({ schema: prioridadInputSchema }),
  ApiOkResponse({ description: 'Prioridad actualizada', schema: prioridadSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiNotFoundResponse({ description: 'Prioridad no encontrada' }),
);
