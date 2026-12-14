import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBody, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

const estadoSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: 'Pendiente' },
    activo: { type: 'boolean', example: true },
  },
};
const inputSchema = {
  type: 'object' as const,
  required: ['descripcion'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string', minLength: 1, maxLength: 255 },
    activo: { type: 'boolean' },
  },
};
const idParam = () => ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1, maximum: 2147483647 } });

export const ApiEstadosSolicitud = () => ApiTags('Estados de solicitud');
export const ApiListarEstadosSolicitud = (activos = false) => applyDecorators(
  ApiOperation({ summary: activos ? 'Listar estados de solicitud activos' : 'Listar estados de solicitud' }),
  ApiOkResponse({ description: 'Estados ordenados por descripción', schema: { type: 'array', items: estadoSchema } }),
);
export const ApiBuscarEstadoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un estado de solicitud' }), idParam(),
  ApiOkResponse({ description: 'Estado encontrado', schema: estadoSchema }),
  ApiBadRequestResponse({ description: 'ID inválido' }),
  ApiNotFoundResponse({ description: 'Estado no encontrado' }),
);
export const ApiCrearEstadoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Crear un estado de solicitud' }), ApiBody({ schema: inputSchema }),
  ApiCreatedResponse({ description: 'Estado creado', schema: estadoSchema }),
  ApiBadRequestResponse({ description: 'Datos inválidos' }),
);
export const ApiActualizarEstadoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un estado de solicitud' }), idParam(), ApiBody({ schema: inputSchema }),
  ApiOkResponse({ description: 'Estado actualizado', schema: estadoSchema }),
  ApiBadRequestResponse({ description: 'ID o datos inválidos' }),
  ApiNotFoundResponse({ description: 'Estado no encontrado' }),
);
