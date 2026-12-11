import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

const profesionalSchema = {
  type: 'object' as const,
  required: ['id', 'usuario_id', 'cargo_id', 'activo', 'usuario', 'nombre', 'correo', 'usuario_activo', 'cargo', 'cargo_activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    usuario_id: { type: 'integer', example: 1 },
    cargo_id: { type: 'integer', example: 1 },
    activo: { type: 'boolean', example: true },
    usuario: { type: 'string', example: 'usuario1' },
    nombre: { type: 'string', example: 'Nombre del usuario' },
    correo: { type: 'string', format: 'email', example: 'usuario@example.com' },
    usuario_activo: { type: 'boolean', example: true },
    cargo: { type: 'string', example: 'Coordinador' },
    cargo_activo: { type: 'boolean', example: true },
  },
};

const inputSchema = {
  type: 'object' as const,
  required: ['usuario_id', 'cargo_id'],
  additionalProperties: false,
  properties: {
    usuario_id: { type: 'integer', minimum: 1, maximum: 2147483647 },
    cargo_id: { type: 'integer', minimum: 1, maximum: 2147483647 },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del profesional',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiProfesionales = () => applyDecorators(
  ApiTags('Profesionales'),
  ApiForbiddenResponse({ description: 'Permiso no configurado o no asignado' }),
);

export const ApiListarProfesionales = () => applyDecorators(
  ApiOperation({ summary: 'Listar profesionales' }),
  ApiOkResponse({ description: 'Profesionales ordenados por nombre', schema: { type: 'array', items: profesionalSchema } }),
);

export const ApiListarUsuariosProfesional = () => applyDecorators(
  ApiOperation({ summary: 'Listar usuarios para profesionales' }),
  ApiOkResponse({
    description: 'Usuarios disponibles, incluidos los inactivos',
    schema: { type: 'array', items: {
      type: 'object',
      required: ['id', 'usuario', 'nombre', 'correo', 'activo'],
      properties: {
        id: { type: 'integer' }, usuario: { type: 'string' },
        nombre: { type: 'string' }, correo: { type: 'string', format: 'email' }, activo: { type: 'boolean' },
      },
    } },
  }),
);

export const ApiListarCargosProfesional = () => applyDecorators(
  ApiOperation({ summary: 'Listar cargos para profesionales' }),
  ApiOkResponse({
    description: 'Cargos disponibles, incluidos los inactivos',
    schema: { type: 'array', items: {
      type: 'object',
      required: ['id', 'descripcion', 'activo'],
      properties: { id: { type: 'integer' }, descripcion: { type: 'string' }, activo: { type: 'boolean' } },
    } },
  }),
);

export const ApiBuscarProfesional = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un profesional' }),
  idParam(),
  ApiOkResponse({ description: 'Profesional encontrado', schema: profesionalSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Profesional no encontrado' }),
);

export const ApiCrearProfesional = () => applyDecorators(
  ApiOperation({ summary: 'Crear un profesional' }),
  ApiBody({ schema: inputSchema }),
  ApiCreatedResponse({ description: 'Profesional creado', schema: profesionalSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos o usuario o cargo inexistente' }),
  ApiConflictResponse({ description: 'El usuario ya tiene un profesional registrado' }),
);

export const ApiActualizarProfesional = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un profesional' }),
  idParam(),
  ApiBody({ schema: inputSchema }),
  ApiOkResponse({ description: 'Profesional actualizado', schema: profesionalSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos o usuario o cargo inexistente' }),
  ApiNotFoundResponse({ description: 'Profesional no encontrado' }),
  ApiConflictResponse({ description: 'El usuario ya tiene un profesional registrado' }),
);
