import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBadGatewayResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';

const usuarioSchema = {
  type: 'object' as const,
  required: ['id', 'usuario', 'nombre', 'correo', 'tema_dx', 'activo', 'cargo_id', 'cargo', 'cargo_activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    usuario: { type: 'string', example: 'admin' },
    nombre: { type: 'string', example: 'Administrador' },
    correo: { type: 'string', format: 'email', example: 'admin@example.com' },
    tema_dx: { type: 'string', nullable: true, example: null },
    activo: { type: 'boolean', example: true },
    cargo_id: { type: 'integer', nullable: true, example: 1 },
    cargo: { type: 'string', nullable: true, example: 'PSICÓLOGO' },
    cargo_activo: { type: 'boolean', nullable: true, example: true },
  },
};

const usuarioCrearSchema = {
  type: 'object' as const,
  required: ['usuario', 'nombre', 'correo'],
  additionalProperties: false,
  properties: {
    usuario: { type: 'string', minLength: 1, maxLength: 60, example: 'admin' },
    nombre: { type: 'string', minLength: 1, maxLength: 120, example: 'Administrador' },
    correo: { type: 'string', format: 'email', maxLength: 150, example: 'admin@example.com' },
    activo: { type: 'boolean', example: true },
    cargo_id: { type: 'integer', minimum: 1, nullable: true, description: 'Cargo activo opcional del profesional' },
  },
};

const usuarioActualizarSchema = {
  type: 'object' as const,
  additionalProperties: false,
  minProperties: 1,
  properties: {
    usuario: { type: 'string', minLength: 1, maxLength: 60, example: 'admin' },
    nombre: { type: 'string', minLength: 1, maxLength: 120, example: 'Administrador' },
    correo: { type: 'string', format: 'email', maxLength: 150, example: 'admin@example.com' },
    activo: { type: 'boolean', example: true },
    cargo_id: { type: 'integer', minimum: 1, nullable: true, description: 'Cargo activo; null desactiva el profesional' },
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

export const ApiListarCargosUsuario = () => applyDecorators(
  ApiOperation({ summary: 'Listar cargos activos para asignar a usuarios' }),
  ApiOkResponse({
    description: 'Cargos activos',
    schema: { type: 'array', items: {
      type: 'object', required: ['id', 'descripcion'],
      properties: { id: { type: 'integer' }, descripcion: { type: 'string' } },
    } },
  }),
);

export const ApiBuscarUsuario = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un usuario' }),
  idParam(),
  ApiOkResponse({ description: 'Usuario encontrado', schema: usuarioSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Usuario no encontrado' }),
);

export const ApiCrearUsuario = () => applyDecorators(
  ApiOperation({ summary: 'Crear un usuario y enviar sus datos de acceso por correo' }),
  ApiBody({ schema: usuarioCrearSchema }),
  ApiCreatedResponse({
    description: 'Usuario creado. Si correo_enviado es false, el usuario se conservó, pero el correo no fue aceptado.',
    schema: {
      ...usuarioSchema,
      required: [...usuarioSchema.required, 'correo_enviado'],
      properties: { ...usuarioSchema.properties, correo_enviado: { type: 'boolean', example: true } },
    },
  }),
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

export const ApiRestablecerClave = () => applyDecorators(
  ApiOperation({ summary: 'Restablecer la contraseña y enviarla por correo' }),
  idParam(),
  ApiOkResponse({
    description: 'Contraseña restablecida y correo aceptado por el servidor SMTP',
    schema: {
      type: 'object',
      required: ['mensaje'],
      properties: { mensaje: { type: 'string', example: 'Contraseña restablecida y correo enviado.' } },
    },
  }),
  ApiBadRequestResponse({ description: 'ID inválido' }),
  ApiForbiddenResponse({ description: 'No se puede restablecer la contraseña del usuario de la sesión' }),
  ApiNotFoundResponse({ description: 'Usuario no encontrado' }),
  ApiBadGatewayResponse({ description: 'No se pudo enviar el correo; se conserva la contraseña anterior' }),
);
