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

const departamentoSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: 'Recursos humanos' },
    activo: { type: 'boolean', example: true },
  },
};

const departamentoInputSchema = {
  type: 'object' as const,
  required: ['descripcion'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string', minLength: 1, maxLength: 255, example: 'Recursos humanos' },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del departamento',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiDepartamentos = () => ApiTags('Departamentos');

export const ApiListarDepartamentos = () => applyDecorators(
  ApiOperation({ summary: 'Listar departamentos' }),
  ApiOkResponse({ description: 'Departamentos ordenados por descripción ascendente', schema: { type: 'array', items: departamentoSchema } }),
);

export const ApiListarDepartamentosActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar departamentos activos' }),
  ApiOkResponse({ description: 'Departamentos activos ordenados por descripción ascendente', schema: { type: 'array', items: departamentoSchema } }),
);

export const ApiBuscarDepartamento = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un departamento' }),
  idParam(),
  ApiOkResponse({ description: 'Departamento encontrado', schema: departamentoSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Departamento no encontrado' }),
);

export const ApiCrearDepartamento = () => applyDecorators(
  ApiOperation({ summary: 'Crear un departamento' }),
  ApiBody({ schema: departamentoInputSchema }),
  ApiCreatedResponse({ description: 'Departamento creado', schema: departamentoSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
  ApiConflictResponse({ description: 'La descripcion ya existe' }),
);

export const ApiActualizarDepartamento = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un departamento' }),
  idParam(),
  ApiBody({ schema: departamentoInputSchema }),
  ApiOkResponse({ description: 'Departamento actualizado', schema: departamentoSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiNotFoundResponse({ description: 'Departamento no encontrado' }),
  ApiConflictResponse({ description: 'La descripcion ya existe' }),
);
