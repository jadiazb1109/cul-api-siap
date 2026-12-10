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
} from '@nestjs/swagger';

const usuarioSchema = {
  type: 'object' as const,
  required: ['id', 'usuario', 'nombre', 'correo', 'tema_dx', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    usuario: { type: 'string', example: 'admin' },
    nombre: { type: 'string', example: 'Administrador' },
    correo: { type: 'string', format: 'email', example: 'admin@example.com' },
    tema_dx: { type: 'string', nullable: true, example: null },
    activo: { type: 'boolean', example: true },
  },
};

const usuarioCrearSchema = {
  type: 'object' as const,
  required: ['usuario', 'nombre', 'correo', 'clave'],
  additionalProperties: false,
  properties: {
    usuario: { type: 'string', minLength: 1, maxLength: 60, example: 'admin' },
    nombre: { type: 'string', minLength: 1, maxLength: 120, example: 'Administrador' },
    correo: { type: 'string', format: 'email', maxLength: 150, example: 'admin@example.com' },
    clave: { type: 'string', minLength: 8, maxLength: 255, format: 'password', example: 'ClaveSegura123!' },
    tema_dx: { type: 'string', maxLength: 40, nullable: true, example: null },
    activo: { type: 'boolean', example: true },
  },
};

const usuarioActualizarSchema = {
  type: 'object' as const,
  additionalProperties: false,
  properties: {
    usuario: { type: 'string', minLength: 1, maxLength: 60, example: 'admin' },
    nombre: { type: 'string', minLength: 1, maxLength: 120, example: 'Administrador' },
    correo: { type: 'string', format: 'email', maxLength: 150, example: 'admin@example.com' },
    clave: { type: 'string', minLength: 8, maxLength: 255, format: 'password', example: 'ClaveSegura123!' },
    tema_dx: { type: 'string', maxLength: 40, nullable: true, example: null },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del usuario',
  schema: { type: 'integer', minimum: 1 },
});

export const ApiListarUsuarios = () => applyDecorators(
  ApiOperation({ summary: 'Listar usuarios' }),
  ApiOkResponse({ description: 'Usuarios ordenados por ID', schema: { type: 'array', items: usuarioSchema } }),
);

export const ApiListarUsuariosActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar usuarios activos' }),
  ApiOkResponse({ description: 'Usuarios activos ordenados por ID', schema: { type: 'array', items: usuarioSchema } }),
);

export const ApiBuscarUsuario = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un usuario' }),
  idParam(),
  ApiOkResponse({ description: 'Usuario encontrado', schema: usuarioSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Usuario no encontrado' }),
);

export const ApiCrearUsuario = () => applyDecorators(
  ApiOperation({ summary: 'Crear un usuario' }),
  ApiBody({ schema: usuarioCrearSchema }),
  ApiCreatedResponse({ description: 'Usuario creado', schema: usuarioSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
  ApiConflictResponse({ description: 'El usuario o correo ya existe' }),
);

export const ApiActualizarUsuario = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un usuario' }),
  idParam(),
  ApiBody({ schema: usuarioActualizarSchema }),
  ApiOkResponse({ description: 'Usuario actualizado', schema: usuarioSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiNotFoundResponse({ description: 'Usuario no encontrado' }),
  ApiConflictResponse({ description: 'El usuario o correo ya existe' }),
);
