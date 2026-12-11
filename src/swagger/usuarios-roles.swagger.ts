import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiNotFoundResponse,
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

export const ApiUsuarios = () => ApiTags('Usuarios');

export const ApiListarRolesUsuario = () => applyDecorators(
  ApiOperation({ summary: 'Listar roles asignados a un usuario' }),
  ApiParam({ name: 'id', description: 'Identificador del usuario', schema: { type: 'integer', minimum: 1 } }),
  ApiOkResponse({ description: 'Roles asignados al usuario ordenados por descripción ascendente', schema: { type: 'array', items: rolSchema } }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Usuario no encontrado' }),
);

export const ApiAsignarRolesUsuario = () => applyDecorators(
  ApiOperation({ summary: 'Asignar roles a un usuario y reemplazar las asignaciones previas' }),
  ApiParam({ name: 'id', description: 'Identificador del usuario', schema: { type: 'integer', minimum: 1 } }),
  ApiBody({
    schema: {
      type: 'object',
      required: ['rol_ids'],
      additionalProperties: false,
      properties: {
        rol_ids: {
          type: 'array',
          uniqueItems: true,
          items: { type: 'integer', minimum: 1 },
          example: [1, 2],
        },
      },
    },
  }),
  ApiOkResponse({ description: 'Asignaciones reemplazadas y roles actuales', schema: { type: 'array', items: rolSchema } }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
  ApiNotFoundResponse({ description: 'Usuario o uno de los roles no encontrado' }),
);
