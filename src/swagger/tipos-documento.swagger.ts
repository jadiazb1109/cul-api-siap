import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

const tipoSchema = {
  type: 'object' as const,
  required: ['id', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    descripcion: { type: 'string', example: 'Documento de soporte' },
    activo: { type: 'boolean', example: true },
  },
};

const inputSchema = {
  type: 'object' as const,
  required: ['descripcion'],
  additionalProperties: false,
  properties: {
    descripcion: { type: 'string', minLength: 1, maxLength: 255, example: 'Documento de soporte' },
    activo: { type: 'boolean', example: true },
  },
};

const idParam = () => ApiParam({
  name: 'id',
  description: 'Identificador del tipo de documento',
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 },
});

export const ApiTiposDocumento = () => ApiTags('Tipos de documentos');

export const ApiListarTiposDocumento = () => applyDecorators(
  ApiOperation({ summary: 'Listar tipos de documentos' }),
  ApiOkResponse({ description: 'Tipos de documentos ordenados por descripción', schema: { type: 'array', items: tipoSchema } }),
);

export const ApiListarTiposDocumentoActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar tipos de documentos activos' }),
  ApiOkResponse({ description: 'Tipos de documentos activos ordenados por descripción', schema: { type: 'array', items: tipoSchema } }),
);

export const ApiBuscarTipoDocumento = () => applyDecorators(
  ApiOperation({ summary: 'Consultar un tipo de documento' }),
  idParam(),
  ApiOkResponse({ description: 'Tipo de documento encontrado', schema: tipoSchema }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Tipo de documento no encontrado' }),
);

export const ApiCrearTipoDocumento = () => applyDecorators(
  ApiOperation({ summary: 'Crear un tipo de documento' }),
  ApiBody({ schema: inputSchema }),
  ApiCreatedResponse({ description: 'Tipo de documento creado', schema: tipoSchema }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
);

export const ApiActualizarTipoDocumento = () => applyDecorators(
  ApiOperation({ summary: 'Actualizar un tipo de documento' }),
  idParam(),
  ApiBody({ schema: inputSchema }),
  ApiOkResponse({ description: 'Tipo de documento actualizado', schema: tipoSchema }),
  ApiBadRequestResponse({ description: 'ID o datos invalidos' }),
  ApiNotFoundResponse({ description: 'Tipo de documento no encontrado' }),
);
