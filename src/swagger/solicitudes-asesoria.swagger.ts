import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiForbiddenResponse,
  ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiServiceUnavailableResponse, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';

const id = { type: 'integer', minimum: 1, maximum: 2147483647 } as const;
const cadena = (maxLength?: number) => ({ type: 'string' as const, ...(maxLength ? { maxLength } : {}) });
const correo = { type: 'string' as const, format: 'email', maxLength: 160 };

export function ApiRespuestasPruebaSolicitud() {
  return applyDecorators(
    ApiOperation({ summary: 'Consultar las respuestas seleccionadas en un test, incluso inactivo' }),
    ApiOkResponse({ schema: { type: 'object', required: ['nombre', 'respuestas'], properties: {
      nombre: { ...cadena(200), nullable: true },
      respuestas: { type: 'array', items: { type: 'object', required: ['pregunta', 'respuesta', 'valor'], properties: {
        pregunta: cadena(), respuesta: cadena(), valor: { ...cadena(), nullable: true },
      } } },
    } } }),
    ApiForbiddenResponse({ description: 'No tiene permiso para consultar las respuestas' }),
    ApiNotFoundResponse({ description: 'La solicitud o el test no están disponibles' }),
  );
}

export function ApiDesactivarPruebaSolicitud() {
  return applyDecorators(
    ApiOperation({ summary: 'Desactivar el vínculo de la solicitud y el test, conservando los demás vínculos y las respuestas históricas' }),
    ApiNoContentResponse({ description: 'Test desactivado' }),
    ApiForbiddenResponse({ description: 'No tiene permiso para desactivar el test' }),
    ApiNotFoundResponse({ description: 'La solicitud o el test no están disponibles' }),
  );
}

export function ApiOpcionesTestSolicitud() {
  return applyDecorators(
    ApiOperation({ summary: 'Listar test activos y señalar los ya aplicados a la solicitud' }),
    ApiOkResponse({ schema: { type: 'array', items: { type: 'object', required: ['id', 'nombre', 'aplicada'],
      properties: { id, nombre: { ...cadena(200), nullable: true }, aplicada: { type: 'boolean' } } } } }),
    ApiForbiddenResponse({ description: 'No tiene permiso para adicionar test' }),
    ApiNotFoundResponse({ description: 'Solicitud activa no encontrada' }),
  );
}

export function ApiDetalleTestSolicitud() {
  return applyDecorators(
    ApiOperation({ summary: 'Consultar instrucciones, preguntas y opciones de un test activo' }),
    ApiParam({ name: 'pruebaId', schema: id }),
    ApiOkResponse({ description: 'Test activo con preguntas y opciones ordenadas' }),
    ApiBadRequestResponse({ description: 'Test no disponible o configuración inválida' }),
    ApiForbiddenResponse({ description: 'No tiene permiso para adicionar test' }),
  );
}

export function ApiGuardarTestSolicitud() {
  return applyDecorators(
    ApiOperation({ summary: 'Guardar una aplicación completa de un test en la solicitud' }),
    ApiBody({ schema: { type: 'object', additionalProperties: false, required: ['prueba_id', 'respuestas'], properties: {
      prueba_id: id, respuestas: { type: 'array', minItems: 1, maxItems: 1000, items: {
        type: 'object', additionalProperties: false, required: ['pregunta_id', 'valor'],
        properties: { pregunta_id: id, valor: { ...cadena(1000), minLength: 1 } },
      } },
    } } }),
    ApiCreatedResponse({ description: 'Test guardado', schema: { type: 'object', required: ['id'], properties: { id } } }),
    ApiBadRequestResponse({ description: 'Respuestas, configuración o período actual inválidos' }),
    ApiConflictResponse({ description: 'Ya existe una aplicación activa del test' }),
    ApiForbiddenResponse({ description: 'No tiene permiso para adicionar test' }),
    ApiNotFoundResponse({ description: 'Solicitud activa no encontrada' }),
  );
}

export function ApiEnviarTestSolicitud() {
  return applyDecorators(
    ApiOperation({ summary: 'Crear test pendiente y enviar enlace de un solo uso por correo' }),
    ApiBody({ schema: { type: 'object', additionalProperties: false, required: ['prueba_id', 'correo'],
      properties: { prueba_id: id, correo } } }),
    ApiCreatedResponse({ schema: { type: 'object', required: ['id'], properties: { id } } }),
    ApiBadRequestResponse({ description: 'Origen, test o período inválido' }),
    ApiConflictResponse({ description: 'Ya existe una aplicación activa del test' }),
    ApiForbiddenResponse({ description: 'No tiene permiso para adicionar test' }),
    ApiServiceUnavailableResponse({ description: 'Correo o configuración de origen no disponibles' }),
  );
}

export function ApiConsultarInvitacionTest() {
  return applyDecorators(
    ApiOperation({ summary: 'Consultar test pendiente mediante enlace vigente' }),
    ApiBody({ schema: { type: 'object', additionalProperties: false, required: ['token'],
      properties: { token: { type: 'string', pattern: '^[0-9a-f]{64}$' } } } }),
    ApiOkResponse({ description: 'Test activo con preguntas y opciones' }),
    ApiBadRequestResponse({ description: 'Enlace inválido, vencido o utilizado' }),
  );
}

export function ApiResponderInvitacionTest() {
  return applyDecorators(
    ApiOperation({ summary: 'Guardar respuestas de una invitación vigente una sola vez' }),
    ApiBody({ schema: { type: 'object', additionalProperties: false, required: ['token', 'respuestas'], properties: {
      token: { type: 'string', pattern: '^[0-9a-f]{64}$' },
      respuestas: { type: 'array', minItems: 1, maxItems: 1000, items: {
        type: 'object', additionalProperties: false, required: ['pregunta_id', 'valor'],
        properties: { pregunta_id: id, valor: { ...cadena(1000), minLength: 1 } },
      } },
    } } }),
    ApiNoContentResponse({ description: 'Respuestas guardadas' }),
    ApiBadRequestResponse({ description: 'Enlace o respuestas inválidas' }),
  );
}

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
    prueba_respuestas: { type: 'array' as const, description: 'Obligatoria para solicitudes voluntarias', minItems: 1, maxItems: 1000, items: {
      type: 'object' as const, additionalProperties: false, required: ['pregunta_id', 'valor'],
      properties: { pregunta_id: id, valor: { ...cadena(1000), minLength: 1 } },
    } },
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
  ApiCreatedResponse({ description: 'Solicitud registrada; correo_enviado indica si el servidor SMTP aceptó la confirmación y correo_desactivado indica que la notificación está inactiva', schema: { type: 'object', required: ['id', 'correo_enviado'], properties: { id, correo_enviado: { type: 'boolean' }, correo_desactivado: { type: 'boolean' } } } }),
  ApiBadRequestResponse({ description: 'Datos inválidos o no existe un período actual activo' }),
);

export const ApiPruebaSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Consultar una prueba activa, sus preguntas y opciones' }),
  ApiParam({ name: 'id', description: 'Identificador de la prueba', required: true, schema: id }),
  ApiOkResponse({
    description: 'Prueba, preguntas y opciones activas ordenadas',
    schema: {
      type: 'object', required: ['id', 'nombre', 'descripcion', 'instrucciones', 'interpretacion', 'preguntas'],
      properties: {
        id: { ...id, description: 'Identificador de la prueba' },
        nombre: { ...cadena(200), nullable: true, description: 'Nombre de la prueba' },
        descripcion: { ...cadena(500), nullable: true, description: 'Descripción de la prueba' },
        instrucciones: { ...cadena(1000), nullable: true, description: 'Instrucciones para responder' },
        interpretacion: { ...cadena(1000), nullable: true, description: 'Interpretación de la prueba' },
        preguntas: { type: 'array', description: 'Preguntas activas ordenadas', items: {
          type: 'object', required: ['id', 'orden', 'pregunta', 'opciones'],
          properties: {
            id: { ...id, description: 'Identificador de la pregunta' },
            orden: { ...cadena(), nullable: true, description: 'Orden decimal de la pregunta' },
            pregunta: { ...cadena(), description: 'Texto de la pregunta' },
            opciones: { type: 'array', description: 'Opciones activas ordenadas', items: {
              type: 'object', required: ['id', 'orden', 'respuesta', 'descripcion', 'valor'],
              properties: {
                id: { ...id, description: 'Identificador de la opción' },
                orden: { ...cadena(), nullable: true, description: 'Orden decimal de la opción' },
                respuesta: { ...cadena(), description: 'Texto que se muestra como opción' },
                descripcion: { ...cadena(), nullable: true, description: 'Descripción de la opción' },
                valor: { ...cadena(), description: 'Valor que identifica la opción seleccionada' },
              },
            } },
          },
        } },
      },
    },
  }),
  ApiBadRequestResponse({ description: 'ID inválido, prueba no disponible o configuración inválida' }),
);

export const ApiListarSolicitudesAsesoria = () => applyDecorators(
  ApiOperation({ summary: 'Listar solicitudes de asesoría' }),
  ApiOkResponse({ description: 'Solicitudes con sus catálogos asociados y nombres de pruebas realizadas', schema: {
    type: 'array', items: { type: 'object', properties: {
      pruebas: { type: 'array', description: 'Nombres de las pruebas asociadas a la solicitud', items: { type: 'string', nullable: true } },
      pruebas_realizadas: { type: 'array', description: 'Aplicaciones activas, ordenadas por fecha descendente', items: {
        type: 'object', required: ['id', 'nombre', 'periodo', 'fecha', 'usuario', 'realizada', 'activo', 'correo_destinatario'], properties: {
          id, nombre: { ...cadena(200), nullable: true }, periodo: cadena(), fecha: cadena(), usuario: { ...cadena(60), nullable: true, description: 'Usuario de inicio de sesión' }, realizada: { type: 'boolean' }, activo: { type: 'boolean' }, correo_destinatario: { ...cadena(160), nullable: true },
        },
      } },
    } },
  } }),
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

export const ApiPruebasRealizadas = () => applyDecorators(
  ApiOperation({ summary: 'Listar test activos e inactivos asociados a una solicitud' }),
  paramId(),
  ApiOkResponse({ description: 'Test asociados, incluidos los inactivos', schema: { type: 'array', items: {
    type: 'object', required: ['id', 'nombre', 'periodo', 'fecha', 'usuario', 'realizada', 'activo', 'eliminable', 'correo_destinatario'], properties: {
      id, nombre: { ...cadena(200), nullable: true }, periodo: cadena(), fecha: cadena(), usuario: { ...cadena(60), nullable: true, description: 'Usuario de inicio de sesión' }, realizada: { type: 'boolean' }, activo: { type: 'boolean' }, eliminable: { type: 'boolean' }, correo_destinatario: { ...cadena(160), nullable: true },
    },
  } } }),
  ApiNotFoundResponse({ description: 'Solicitud no encontrada' }),
);

export const ApiResultadoPruebaSolicitud = () => applyDecorators(
  ApiOperation({ summary: 'Consultar puntajes e interpretación de una prueba realizada' }),
  paramId(),
  ApiParam({ name: 'respuestaId', description: 'Identificador de la prueba realizada', schema: id }),
  ApiOkResponse({ description: 'Puntajes orientativos; escalas vacío si la prueba no tiene configuración', schema: {
    type: 'object', required: ['id', 'nombre', 'fecha', 'interpretacion', 'escalas'],
    properties: {
      id, nombre: { ...cadena(200), nullable: true }, fecha: cadena(),
      interpretacion: { ...cadena(1000), nullable: true },
      escalas: { type: 'array', items: { type: 'object',
        required: ['nombre', 'puntaje', 'maximo', 'nivel', 'rangos'],
        properties: {
          nombre: cadena(), puntaje: { type: 'integer' }, maximo: { type: 'integer' }, nivel: cadena(),
          rangos: { type: 'array', items: { type: 'object', required: ['nombre', 'minimo', 'maximo'],
            properties: { nombre: cadena(), minimo: { type: 'integer' }, maximo: { type: 'integer' } } } },
        },
      } },
    },
  } }),
  ApiBadRequestResponse({ description: 'Respuestas o configuración de escalas inconsistentes' }),
  ApiNotFoundResponse({ description: 'Prueba no encontrada o no asociada a la solicitud' }),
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
