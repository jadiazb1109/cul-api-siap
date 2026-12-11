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

const periodoSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'fecha_inicio', 'fecha_fin', 'is_actual', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: '2026-1' },
    fecha_inicio: { type: 'string', format: 'date', example: '2026-01-01' },
    fecha_fin: { type: 'string', format: 'date', example: '2026-12-31' },
    is_actual: { type: 'boolean', example: true },
    activo: { type: 'boolean', example: true },
  },
};

const periodoInputSchema = {
  type: 'object' as const,
  required: ['descripcion', 'fecha_inicio', 'fecha_fin'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string', minLength: 1, maxLength: 200, example: '2026-1' },
    fecha_inicio: { type: 'string', format: 'date', example: '2026-01-01' },
    fecha_fin: { type: 'string', format: 'date', example: '2026-12-31' },
    is_actual: { type: 'boolean', example: false },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del periodo',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiPeriodos = () => ApiTags('Periodos');

export const ApiListarPeriodos = () => applyDecorators(
  ApiOperation({ summary: 'Listar periodos' }),
  ApiOkResponse({ description: 'Periodos ordenados por descripción descendente', schema: { type: 'array', items: periodoSchema } }),
);

export const ApiListarPeriodosActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar periodos activos' }),
  ApiOkResponse({ description: 'Periodos activos ordenados por descripción descendente', schema: { type: 'array', items: periodoSchema } }),
);

export const ApiBuscarPeriodo = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un periodo' }),
  idParam(),
  ApiOkResponse({ description: 'Periodo encontrado', schema: periodoSchema }),
  ApiBadRequestResponse({ description: 'ID inválido' }),
  ApiNotFoundResponse({ description: 'Periodo no encontrado' }),
);

export const ApiBuscarPeriodoActual = () => applyDecorators(
  ApiOperation({ summary: 'Consultar el periodo actual' }),
  ApiOkResponse({ description: 'Periodo actual encontrado', schema: periodoSchema }),
  ApiNotFoundResponse({ description: 'No existe un periodo actual' }),
);

export const ApiCrearPeriodo = () => applyDecorators(
  ApiOperation({ summary: 'Crear un periodo' }),
  ApiBody({ schema: periodoInputSchema }),
  ApiCreatedResponse({ description: 'Periodo creado', schema: periodoSchema }),
  ApiBadRequestResponse({ description: 'Datos inválidos, fechas fuera del formato YYYY-MM-DD o falta un periodo actual' }),
  ApiConflictResponse({ description: 'Ya existe un periodo actual o los datos entran en conflicto' }),
);

export const ApiActualizarPeriodo = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un periodo' }),
  idParam(),
  ApiBody({ schema: periodoInputSchema }),
  ApiOkResponse({ description: 'Periodo actualizado', schema: periodoSchema }),
  ApiBadRequestResponse({ description: 'ID o datos inválidos, fechas fuera del formato YYYY-MM-DD o falta un periodo actual activo al guardar un periodo no actual' }),
  ApiNotFoundResponse({ description: 'Periodo no encontrado' }),
  ApiConflictResponse({ description: 'Ya existe otro periodo actual' }),
);
