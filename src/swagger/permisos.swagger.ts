import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

const permisoSchema = {
  type: 'object' as const,
  required: ['id', 'pagina_id', 'pagina', 'codigo', 'descripcion', 'activo'],
  properties: {
    id: { type: 'integer', example: 1 },
    pagina_id: { type: 'integer', example: 1 },
    pagina: {
      type: 'object' as const,
      required: ['titulo'],
      properties: { titulo: { type: 'string', example: 'Roles' } },
    },
    codigo: { type: 'string', example: 'CREAR' },
    descripcion: { type: 'string', example: 'Crear registros' },
    activo: { type: 'boolean', example: true },
  },
};

export const ApiPermisos = () => ApiTags('Permisos');

export const ApiListarPermisosActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar permisos activos' }),
  ApiOkResponse({ description: 'Permisos activos ordenados por título de página y código ascendentes', schema: { type: 'array', items: permisoSchema } }),
);
