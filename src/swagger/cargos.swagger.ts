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

const cargoSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: 'Coordinador' },
    activo: { type: 'boolean', example: true },
  },
};

const cargoInputSchema = {
  type: 'object' as const,
  required: ['descripcion'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string', minLength: 1, maxLength: 255, example: 'Coordinador' },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del cargo',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiCargos = () => ApiTags('Cargos');

export const ApiListarCargos = () => applyDecorators(
  ApiOperation({ summary: 'Listar cargos' }),
  ApiOkResponse({ description: 'Cargos ordenados por descripción ascendente', schema: { type: 'array', items: cargoSchema } }),
);

export const ApiListarCargosActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar cargos activos' }),
  ApiOkResponse({ description: 'Cargos activos ordenados por descripción ascendente', schema: { type: 'array', items: cargoSchema } }),
);

export const ApiBuscarCargo = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un cargo' }),
  idParam(),
  ApiOkResponse({ description: 'Cargo encontrado', schema: cargoSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Cargo no encontrado' }),
);

export const ApiCrearCargo = () => applyDecorators(
  ApiOperation({ summary: 'Crear un cargo' }),
  ApiBody({ schema: cargoInputSchema }),
  ApiCreatedResponse({ description: 'Cargo creado', schema: cargoSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
);

export const ApiActualizarCargo = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un cargo' }),
  idParam(),
  ApiBody({ schema: cargoInputSchema }),
  ApiOkResponse({ description: 'Cargo actualizado', schema: cargoSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiNotFoundResponse({ description: 'Cargo no encontrado' }),
);
