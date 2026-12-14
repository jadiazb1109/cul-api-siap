import { applyDecorators } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBody, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam } from '@nestjs/swagger';

type Operacion = 'listar' | 'activos' | 'buscar' | 'crear' | 'actualizar';

export function ApiCatalogoGestion(operacion: Operacion, nombre: string, conGestion = false) {
  const propiedades = {
    descripcion: { type: 'string' as const, minLength: 1, maxLength: 255 },
    activo: { type: 'boolean' as const },
    ...(conGestion ? { gestion: { type: 'boolean' as const } } : {}),
  };
  const respuesta = {
    type: 'object' as const,
    required: ['id', 'descripcion', 'activo', ...(conGestion ? ['gestion'] : [])],
    properties: { id: { type: 'integer' as const }, ...propiedades },
  };
  const entrada = { type: 'object' as const, required: ['descripcion'], additionalProperties: false, properties: propiedades };
  const resumen = {
    listar: `Listar ${nombre}`,
    activos: `Listar ${nombre} activos`,
    buscar: `Consultar ${nombre}`,
    crear: `Crear ${nombre}`,
    actualizar: `Modificar ${nombre}`,
  }[operacion];
  const decoradores = [ApiOperation({ summary: resumen })];
  if (operacion === 'buscar' || operacion === 'actualizar') {
    decoradores.push(
      ApiParam({ name: 'id', schema: { type: 'integer', minimum: 1, maximum: 2147483647 } }),
      ApiNotFoundResponse({ description: 'Registro no encontrado' }),
    );
  }
  if (operacion === 'crear' || operacion === 'actualizar') decoradores.push(ApiBody({ schema: entrada }));
  if (operacion === 'listar' || operacion === 'activos') {
    decoradores.push(ApiOkResponse({ schema: { type: 'array', items: respuesta } }));
  } else if (operacion === 'crear') {
    decoradores.push(ApiCreatedResponse({ schema: respuesta }));
  } else {
    decoradores.push(ApiOkResponse({ schema: respuesta }));
  }
  if (operacion !== 'listar' && operacion !== 'activos') {
    decoradores.push(ApiBadRequestResponse({ description: 'Datos inválidos' }));
  }
  return applyDecorators(...decoradores);
}
