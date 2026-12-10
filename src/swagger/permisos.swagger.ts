import { applyDecorators } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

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

export const ApiPermisos = () => ApiTags('Permisos');

export const ApiListarPermisosActivos = () => applyDecorators(
  ApiOperation({ summary: 'Listar permisos activos' }),
  ApiOkResponse({ description: 'Permisos activos ordenados por pagina e ID', schema: { type: 'array', items: permisoSchema } }),
);
