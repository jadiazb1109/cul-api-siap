import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiForbiddenResponse,
  ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';

const id = { type: 'integer', minimum: 1, maximum: 2147483647 } as const;
const cadena = (maxLength?: number) => ({ type: 'string' as const, ...(maxLength ? { maxLength } : {}) });
const correo = { type: 'string' as const, format: 'email', maxLength: 160 };
const opcionalesPersonales = {
  tipo_identificacion_id: { ...id, nullable: true },
  numero_identificacion: { ...cadena(40), nullable: true },
  correo: { ...correo, nullable: true },
  telefono: { ...cadena(30), nullable: true },
};

const crearSchema = {
  type: 'object' as const,
  additionalProperties: false,
  required: ['tipo_solicitud_id', 'poblacion_id', 'nombre_completo', 'observaciones', 'acepta_tratamiento_datos'],
  properties: {
    tipo_solicitud_id: id,
    tipo_remision_id: { ...id, nullable: true },
    remitente_nombre: { ...cadena(150), nullable: true },
    remitente_cargo: { ...cadena(150), nullable: true },
    remitente_correo: { ...correo, nullable: true },
    remitente_telefono: { ...cadena(30), nullable: true },
    poblacion_id: id,
    programa_id: { ...id, nullable: true },
    departamento_id: { ...id, nullable: true },
    nombre_completo: cadena(180),
    ...opcionalesPersonales,
    observaciones: cadena(),
    acepta_tratamiento_datos: { type: 'boolean' as const, enum: [true] },
    acepta_consentimiento: { type: 'boolean' as const },
  },
};

const actualizarSchema = {
  type: 'object' as const,
  additionalProperties: false,
  required: ['periodo_id', 'nombre_completo'],
  properties: {
    periodo_id: id,
    prioridad_id: { ...id, nullable: true },
    motivo_id: { ...id, nullable: true },
    motivo_descripcion: { ...cadena(500), nullable: true },
    estado_id: { ...id, nullable: true },
    profesional_id: { ...id, nullable: true },
    poblacion_id: id,
    programa_id: { ...id, nullable: true },
    departamento_id: { ...id, nullable: true },
    nombre_completo: cadena(180),
    ...opcionalesPersonales,
  },
};

const paramId = () => ApiParam({ name: 'id', schema: id });

export const ApiSolicitudesAsesoria = () => applyDecorators(
  ApiTags('Solicitudes de asesoría'),
  ApiBearerAuth('bearer'),
  ApiUnauthorizedResponse({ description: 'Sesión inválida o ausente' }),
  ApiForbiddenResponse({ description: 'Permiso no asignado' }),
);

export const ApiCrearSolicitudAsesoria = () => applyDecorators(
  ApiOperation({ summary: 'Enviar solicitud pública de asesoría' }),
  ApiBody({ schema: crearSchema }),
  ApiCreatedResponse({ description: 'Solicitud registrada; correo_enviado indica si el servidor SMTP aceptó la confirmación', schema: { type: 'object', required: ['id', 'correo_enviado'], properties: { id, correo_enviado: { type: 'boolean' } } } }),
  ApiBadRequestResponse({ description: 'Datos inválidos o no existe un período actual activo' }),
);

export const ApiListarSolicitudesAsesoria = () => applyDecorators(
  ApiOperation({ summary: 'Listar solicitudes de asesoría' }),
  ApiOkResponse({ description: 'Solicitudes con sus catálogos asociados' }),
);

export const ApiOpcionesSolicitudesAsesoria = () => applyDecorators(
  ApiOperation({ summary: 'Listar opciones para administrar solicitudes' }),
  ApiOkResponse({ description: 'Períodos, prioridades, motivos, estados, profesionales, tipos de identificación, poblaciones, programas y departamentos; incluye inactivos para mostrar relaciones históricas' }),
);

export const ApiBuscarSolicitudAsesoria = () => applyDecorators(
  ApiOperation({ summary: 'Consultar una solicitud de asesoría' }),
  paramId(),
  ApiOkResponse({ description: 'Solicitud encontrada' }),
  ApiNotFoundResponse({ description: 'Solicitud no encontrada' }),
);

export const ApiHistorialEstadosSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Consultar historial de estados de una solicitud' }),
  paramId(),
  ApiOkResponse({
    description: 'Historial ordenado cronológicamente; estado es nulo cuando se quitó',
    schema: { type: 'array', items: {
      type: 'object', required: ['id', 'fecha', 'estado', 'usuario'],
      properties: { id, fecha: cadena(), estado: { ...cadena(), nullable: true }, usuario: cadena() },
    } },
  }),
  ApiNotFoundResponse({ description: 'Solicitud no encontrada' }),
);

export const ApiActualizarSolicitudAsesoria = () => applyDecorators(
  ApiOperation({ summary: 'Modificar asignación y datos personales de la solicitud; los cambios de estado se registran con el usuario autenticado' }),
  paramId(),
  ApiBody({ schema: actualizarSchema }),
  ApiOkResponse({ description: 'Solicitud actualizada' }),
  ApiBadRequestResponse({ description: 'Datos o referencias inválidos' }),
  ApiNotFoundResponse({ description: 'Solicitud no encontrada' }),
);
