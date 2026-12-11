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

const programaSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: 'Psicologia' },
    activo: { type: 'boolean', example: true },
  },
};

const programaInputSchema = {
  type: 'object' as const,
  required: ['descripcion'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string', minLength: 1, maxLength: 255, example: 'Psicologia' },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del programa',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiProgramas = () => ApiTags('Programas');

export const ApiListarProgramas = () => applyDecorators(
  ApiOperation({ summary: 'Listar programas' }),
  ApiOkResponse({ description: 'Programas ordenados por descripción ascendente', schema: { type: 'array', items: programaSchema } }),
);

export const ApiListarProgramasActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar programas activos' }),
  ApiOkResponse({ description: 'Programas activos ordenados por descripción ascendente', schema: { type: 'array', items: programaSchema } }),
);

export const ApiBuscarPrograma = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un programa' }),
  idParam(),
  ApiOkResponse({ description: 'Programa encontrado', schema: programaSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Programa no encontrado' }),
);

export const ApiCrearPrograma = () => applyDecorators(
  ApiOperation({ summary: 'Crear un programa' }),
  ApiBody({ schema: programaInputSchema }),
  ApiCreatedResponse({ description: 'Programa creado', schema: programaSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
  ApiConflictResponse({ description: 'La descripcion ya existe' }),
);

export const ApiActualizarPrograma = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un programa' }),
  idParam(),
  ApiBody({ schema: programaInputSchema }),
  ApiOkResponse({ description: 'Programa actualizado', schema: programaSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiNotFoundResponse({ description: 'Programa no encontrado' }),
  ApiConflictResponse({ description: 'La descripcion ya existe' }),
);
