import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBody, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam } from '@nestjs/swagger';

const permisoSchema = {
  type: 'object' as const,
  required: ['id', 'pagina_id', 'codigo', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    pagina_id: { type: 'integer', example: 1 },
    codigo: { type: 'string', example: 'CREAR' },
    descripcion: { type: 'string', example: 'Crear registros' },
    activo: { type: 'boolean', example: true },
  },
};

export const ApiListarPermisosRol = () => applyDecorators(
  ApiOperation({ summary: 'Listar permisos asignados a un rol' }),
  ApiParam({ name: 'id', description: 'Identificador del rol', schema: { type: 'integer', minimum: 1 } }),
  ApiOkResponse({ description: 'Permisos asignados al rol ordenados por título de página y código ascendentes', schema: { type: 'array', items: permisoSchema } }),
  ApiBadRequestResponse({ description: 'ID invalido' }),
  ApiNotFoundResponse({ description: 'Rol no encontrado' }),
);

export const ApiAsignarPermisosRol = () => applyDecorators(
  ApiOperation({ summary: 'Asignar permisos a un rol y reemplazar los asignados previamente' }),
  ApiParam({ name: 'id', description: 'Identificador del rol', schema: { type: 'integer', minimum: 1 } }),
  ApiBody({
    schema: {
      type: 'object',
      required: ['permiso_ids'],
      additionalProperties: false,
      properties: {
        permiso_ids: {
          type: 'array',
          uniqueItems: true,
          items: { type: 'integer', minimum: 1 },
          example: [1, 2],
        },
      },
    },
  }),
  ApiOkResponse({ description: 'Asignaciones reemplazadas y permisos actuales ordenados por título de página y código ascendentes', schema: { type: 'array', items: permisoSchema } }),
  ApiBadRequestResponse({ description: 'Datos invalidos' }),
  ApiNotFoundResponse({ description: 'Rol o uno de los permisos no encontrado' }),
);
