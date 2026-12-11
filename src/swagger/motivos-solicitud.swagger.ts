import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBody, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

const motivoSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: 'Orientación' },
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

export const ApiMotivosSolicitud = () => ApiTags('Motivos de solicitud');
export const ApiListarMotivosSolicitud = (activos = false) => applyDecorators(
  ApiOperation({ summary: activos ? 'Listar motivos de solicitud activos' : 'Listar motivos de solicitud' }),
  ApiOkResponse({ description: 'Motivos ordenados por descripción', schema: { type: 'array', items: motivoSchema } }),
);
export const ApiBuscarMotivoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un motivo de solicitud' }), idParam(),
  ApiOkResponse({ description: 'Motivo encontrado', schema: motivoSchema }),
  ApiBadRequestResponse({ description: 'ID inválido' }),
  ApiNotFoundResponse({ description: 'Motivo no encontrado' }),
);
export const ApiCrearMotivoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Crear un motivo de solicitud' }), ApiBody({ schema: inputSchema }),
  ApiCreatedResponse({ description: 'Motivo creado', schema: motivoSchema }),
  ApiBadRequestResponse({ description: 'Datos inválidos' }),
);
export const ApiActualizarMotivoSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un motivo de solicitud' }), idParam(), ApiBody({ schema: inputSchema }),
  ApiOkResponse({ description: 'Motivo actualizado', schema: motivoSchema }),
  ApiBadRequestResponse({ description: 'ID o datos inválidos' }),
  ApiNotFoundResponse({ description: 'Motivo no encontrado' }),
);
