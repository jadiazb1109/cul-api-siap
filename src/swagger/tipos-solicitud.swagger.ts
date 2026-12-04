import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

const tipoSolicitudSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo', 'created_at', 'updated_at'],
  properties: {
    id: { type: 'integer' as const, example: 1 },
    descripcion: { type: 'string' as const, example: 'VOLUNTARIA' },
    activo: { type: 'boolean' as const, example: true },
    created_at: { type: 'string' as const, format: 'date-time' },
    updated_at: { type: 'string' as const, format: 'date-time' },
  },
};

const descripcionSchema = {
  type: 'object' as const,
  required: ['descripcion'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string' as const, minLength: 1, maxLength: 200, example: 'VOLUNTARIA' },
    activo: { type: 'boolean' as const, description: 'En creación es true por defecto; en actualización se conserva si se omite' },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del tipo de solicitud',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiTiposSolicitud = () => ApiTags('Tipos de solicitud');

export const ApiListarTiposSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Listar tipos de solicitud' }),
  ApiOkResponse({ description: 'Tipos de solicitud ordenados por ID', schema: { type: 'array', items: tipoSolicitudSchema } }),
);

export const ApiListarTiposSolicitudActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar tipos de solicitud activos' }),
  ApiOkResponse({
    description: 'Tipos de solicitud activos ordenados por ID',
    schema: { type: 'array', items: tipoSolicitudSchema },
  }),
);

export const ApiBuscarTipoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un tipo de solicitud' }),
  idParam(),
  ApiOkResponse({ description: 'Tipo de solicitud encontrado', schema: tipoSolicitudSchema }),
  ApiBadRequestResponse({ description: 'ID inválido' }),
  ApiNotFoundResponse({ description: 'Tipo de solicitud no encontrado' }),
);

export const ApiCrearTipoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Crear un tipo de solicitud' }),
  ApiBody({ schema: descripcionSchema }),
  ApiCreatedResponse({ description: 'Tipo de solicitud creado', schema: tipoSolicitudSchema }),
  ApiBadRequestResponse({ description: 'Datos inválidos' }),
  ApiConflictResponse({ description: 'La descripción ya existe' }),
);

export const ApiActualizarTipoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un tipo de solicitud' }),
  idParam(),
  ApiBody({ schema: descripcionSchema }),
  ApiOkResponse({ description: 'Tipo de solicitud actualizado', schema: tipoSolicitudSchema }),
  ApiBadRequestResponse({ description: 'ID o datos inválidos' }),
  ApiNotFoundResponse({ description: 'Tipo de solicitud no encontrado' }),
  ApiConflictResponse({ description: 'La descripción ya existe' }),
);

export const ApiEliminarTipoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Eliminar un tipo de solicitud' }),
  idParam(),
  ApiNoContentResponse({ description: 'Tipo de solicitud eliminado' }),
  ApiBadRequestResponse({ description: 'ID inválido' }),
  ApiNotFoundResponse({ description: 'Tipo de solicitud no encontrado' }),
);
