import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

const resumenProperties = {
  id: { type: 'integer' as const },
  user_id: { type: 'integer' as const, nullable: true },
  usuario: { type: 'string' as const, nullable: true },
  method: { type: 'string' as const },
  path: { type: 'string' as const },
  status_code: { type: 'integer' as const },
  ip_address: { type: 'string' as const },
  created_at: { type: 'string' as const, format: 'date-time' },
};
const resumen = { type: 'object' as const, required: Object.keys(resumenProperties), properties: resumenProperties };
const detalleProperties = {
  ...resumenProperties,
  user_agent: { type: 'string' as const },
  request_body: { type: 'string' as const, nullable: true },
  response_body: { type: 'string' as const, nullable: true },
  error_body: { type: 'string' as const, nullable: true },
};
const detalle = { type: 'object' as const, required: Object.keys(detalleProperties), properties: detalleProperties };

export const ApiAuditoria = () => ApiTags('Auditoría');

export const ApiListarAuditoria = () => applyDecorators(
  ApiOperation({ summary: 'Listar registros de auditoría sin cuerpos ni agente de usuario' }),
  ApiOkResponse({ description: 'Registros ordenados por ID descendente', schema: { type: 'array', items: resumen } }),
);

export const ApiBuscarAuditoria = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un registro completo de auditoría' }),
  ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1, maximum: 2147483647 } }),
  ApiOkResponse({ description: 'Registro encontrado', schema: detalle }),
  ApiBadRequestResponse({ description: 'ID inválido' }),
  ApiNotFoundResponse({ description: 'Registro no encontrado' }),
);
