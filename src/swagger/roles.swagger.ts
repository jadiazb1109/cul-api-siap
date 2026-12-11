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

const rolSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: 'Administrador' },
    activo: { type: 'boolean', example: true },
  },
};

const rolInputSchema = {
  type: 'object' as const,
  required: ['descripcion'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string', minLength: 1, maxLength: 255, example: 'Administrador' },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del rol',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiRoles = () => ApiTags('Roles');

export const ApiListarRoles = () => applyDecorators(
  ApiOperation({ summary: 'Listar roles' }),
  ApiOkResponse({ description: 'Roles ordenados por descripción ascendente', schema: { type: 'array', items: rolSchema } }),
);

export const ApiListarRolesActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar roles activos' }),
  ApiOkResponse({ description: 'Roles activos ordenados por descripción ascendente', schema: { type: 'array', items: rolSchema } }),
);

export const ApiBuscarRol = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un rol' }),
  idParam(),
  ApiOkResponse({ description: 'Rol encontrado', schema: rolSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Rol no encontrado' }),
);

export const ApiCrearRol = () => applyDecorators(
  ApiOperation({ summary: 'Crear un rol' }),
  ApiBody({ schema: rolInputSchema }),
  ApiCreatedResponse({ description: 'Rol creado', schema: rolSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
  ApiConflictResponse({ description: 'La descripcion ya existe' }),
);

export const ApiActualizarRol = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un rol' }),
  idParam(),
  ApiBody({ schema: rolInputSchema }),
  ApiOkResponse({ description: 'Rol actualizado', schema: rolSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiNotFoundResponse({ description: 'Rol no encontrado' }),
  ApiConflictResponse({ description: 'La descripcion ya existe' }),
);

export const ApiListarUsuariosRol = () => applyDecorators(
  ApiOperation({ summary: 'Listar usuarios asignados a un rol' }),
  idParam(),
  ApiOkResponse({
    description: 'Usuarios que tienen el rol',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'usuario', 'nombre', 'correo', 'activo'],
        properties: {
          id: { type: 'integer', example: 1 },
          usuario: { type: 'string', example: 'admin' },
          nombre: { type: 'string', example: 'Administrador' },
          correo: { type: 'string', example: 'admin@example.com' },
          activo: { type: 'boolean', example: true },
        },
      },
    },
  }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Rol no encontrado' }),
);
