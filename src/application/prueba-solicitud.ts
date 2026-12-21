import { ConflictException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { DatosInvalidosError, RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';
import { OrigenTest } from './resultados-pruebas';

interface OpcionPrueba {
  id: number;
  pregunta_id: number;
  orden: string | null;
  respuesta: string;
  descripcion: string | null;
  valor: string;
}

interface PreguntaPrueba {
  id: number;
  orden: string | null;
  pregunta: string;
  tipo: string | null;
  tipo_activo: boolean | null;
  opciones: OpcionPrueba[];
}

export interface RespuestaPrueba {
  pregunta_id: number;
  valor: string;
}

export async function cargarPruebaSolicitud(manager: EntityManager, pruebaId: number, bloquear = false) {
  if (bloquear) {
    await manager.query(`
      LOCK TABLE psi_pruebas, psi_pruebas_preguntas, psi_pruebas_preguntas_respuestas,
        m_psi_tipos_pregunta IN SHARE MODE
    `);
  }
  const pruebas: { id: number; nombre: string | null; descripcion: string | null; instrucciones: string | null; interpretacion: string | null }[] = await manager.query(
    'SELECT id, nombre, descripcion, instrucciones, interpretacion FROM psi_pruebas WHERE id = $1 AND activo = TRUE', [pruebaId],
  );
  if (!pruebas.length) throw new DatosInvalidosError('La prueba requerida no está disponible.');
  const preguntas: PreguntaPrueba[] = await manager.query(`
    SELECT pregunta.id, pregunta.orden, pregunta.pregunta, tipo.descripcion AS tipo, tipo.activo AS tipo_activo
    FROM psi_pruebas_preguntas pregunta
    LEFT JOIN m_psi_tipos_pregunta tipo ON tipo.id = pregunta.tipo_id
    WHERE pregunta.prueba_id = $1 AND pregunta.activo = TRUE
    ORDER BY pregunta.orden NULLS LAST, pregunta.id
  `, [pruebaId]);
  if (!preguntas.length) throw new DatosInvalidosError('La prueba no tiene preguntas activas.');
  const opciones: OpcionPrueba[] = await manager.query(`
    SELECT respuesta.id, respuesta.pregunta_id, respuesta.orden, respuesta.respuesta, respuesta.descripcion, respuesta.valor
    FROM psi_pruebas_preguntas_respuestas respuesta
    JOIN psi_pruebas_preguntas pregunta ON pregunta.id = respuesta.pregunta_id
    WHERE pregunta.prueba_id = $1 AND pregunta.activo = TRUE AND respuesta.activo = TRUE
    ORDER BY respuesta.orden NULLS LAST, respuesta.id
  `, [pruebaId]);
  for (const pregunta of preguntas) {
    pregunta.opciones = opciones.filter(opcion => opcion.pregunta_id === pregunta.id);
    if (pregunta.tipo !== 'SELECT' || pregunta.tipo_activo !== true ||
        typeof pregunta.pregunta !== 'string' || !pregunta.pregunta.trim() ||
        !pregunta.opciones.length ||
        pregunta.opciones.some(opcion => typeof opcion.respuesta !== 'string' || !opcion.respuesta.trim() ||
          typeof opcion.valor !== 'string' || !opcion.valor.trim()) ||
        new Set(pregunta.opciones.map(opcion => opcion.valor)).size !== pregunta.opciones.length) {
      throw new DatosInvalidosError('La configuración de la prueba no es válida.');
    }
  }
  return { ...pruebas[0], preguntas };
}

export async function consultarPruebaSolicitud(manager: EntityManager, pruebaId: number) {
  const prueba = await cargarPruebaSolicitud(manager, pruebaId);
  return {
    id: prueba.id, nombre: prueba.nombre, descripcion: prueba.descripcion,
    instrucciones: prueba.instrucciones, interpretacion: prueba.interpretacion,
    preguntas: prueba.preguntas.map(({ id, orden, pregunta, opciones }) => ({
      id, orden, pregunta, opciones: opciones.map(({ id, orden, respuesta, descripcion, valor }) =>
        ({ id, orden, respuesta, descripcion, valor })),
    })),
  };
}

export async function guardarRespuestasPrueba(
  manager: EntityManager, pruebaId: number, solicitudId: number, periodoId: number, respuestas: RespuestaPrueba[],
  usuarioId: number | null = null, origen: OrigenTest = 'solicitud',
): Promise<number> {
  const prueba = await cargarPruebaSolicitud(manager, pruebaId, true);
  const opcionesSeleccionadas = validarRespuestas(prueba.preguntas, respuestas);
  const [registro]: { id: number }[] = await manager.query(`
    INSERT INTO psi_respuestas_pruebas (periodo_id, prueba_id, usuario_id)
    VALUES ($1, $2, $3) RETURNING id
  `, [periodoId, prueba.id, usuarioId]);
  const tabla = origen === 'expediente' ? 'expedientes_psi_respuestas_pruebas' : 'solicitudes_psi_respuestas_pruebas';
  const campo = origen === 'expediente' ? 'expediente_id' : 'solicitud_id';
  await manager.query(`
    INSERT INTO ${tabla} (${campo}, respuesta_id)
    VALUES ($1, $2)
  `, [solicitudId, registro.id]);
  await guardarDetalleRespuestas(manager, registro.id, opcionesSeleccionadas);
  return registro.id;
}

function validarRespuestas(preguntas: PreguntaPrueba[], respuestas: RespuestaPrueba[]): OpcionPrueba[] {
  const porPregunta = new Map(respuestas.map(respuesta => [respuesta.pregunta_id, respuesta.valor]));
  if (porPregunta.size !== respuestas.length || porPregunta.size !== preguntas.length) {
    throw new DatosInvalidosError('Debe responder cada pregunta de la prueba una sola vez.');
  }
  return preguntas.map(pregunta => {
    const opcion = pregunta.opciones.find(item => item.valor === porPregunta.get(pregunta.id));
    if (!opcion) throw new DatosInvalidosError('La prueba contiene respuestas inválidas o incompletas.');
    return opcion;
  });
}

async function guardarDetalleRespuestas(manager: EntityManager, respuestaId: number, opciones: OpcionPrueba[]) {
  for (const opcion of opciones) {
    await manager.query(`
      INSERT INTO psi_respuestas_pruebas_preguntas (respuesta_prueba_id, respuesta_id, valor)
      VALUES ($1, $2, $3)
    `, [respuestaId, opcion.id, opcion.valor]);
  }
}

export async function completarRespuestasPrueba(manager: EntityManager, pruebaId: number, respuestaId: number, respuestas: RespuestaPrueba[]) {
  const prueba = await cargarPruebaSolicitud(manager, pruebaId, true);
  await guardarDetalleRespuestas(manager, respuestaId, validarRespuestas(prueba.preguntas, respuestas));
}

export async function listarOpcionesTestSolicitud(manager: EntityManager, solicitudId: number, origen: OrigenTest = 'solicitud') {
  const entidad = origen === 'expediente' ? 'expedientes' : 'solicitudes_asesorias';
  const condicionActiva = origen === 'solicitud' ? 'AND activo = TRUE' : '';
  const tabla = origen === 'expediente' ? 'expedientes_psi_respuestas_pruebas' : 'solicitudes_psi_respuestas_pruebas';
  const campo = origen === 'expediente' ? 'expediente_id' : 'solicitud_id';
  const [solicitud]: { existe: boolean }[] = await manager.query(
    `SELECT EXISTS (SELECT 1 FROM ${entidad} WHERE id = $1 ${condicionActiva}) AS existe`, [solicitudId],
  );
  if (!solicitud.existe) throw new RecursoNoEncontradoError(origen === 'expediente' ? 'Expediente no encontrado.' : 'Solicitud activa no encontrada.');
  return manager.query(`
    SELECT prueba.id, prueba.nombre, EXISTS (
      SELECT 1 FROM ${tabla} enlace
      JOIN psi_respuestas_pruebas registro ON registro.id = enlace.respuesta_id
      WHERE enlace.${campo} = $1 AND registro.prueba_id = prueba.id
        AND registro.activo = TRUE
    ) AS aplicada
    FROM psi_pruebas prueba WHERE prueba.activo = TRUE
    ORDER BY prueba.nombre, prueba.id
  `, [solicitudId]);
}

export async function validarNuevaAplicacion(
  manager: EntityManager, solicitudId: number, pruebaId: number, usuarioId: number, profesional = false, origen: OrigenTest = 'solicitud',
): Promise<{ periodoId: number; nombreSolicitante: string }> {
  const entidad = origen === 'expediente' ? 'expedientes' : 'solicitudes_asesorias';
  const condicionActiva = origen === 'solicitud' ? 'AND activo = TRUE' : '';
  const tabla = origen === 'expediente' ? 'expedientes_psi_respuestas_pruebas' : 'solicitudes_psi_respuestas_pruebas';
  const campo = origen === 'expediente' ? 'expediente_id' : 'solicitud_id';
  const [solicitud]: { profesional_id: number | null; nombre_completo: string }[] = await manager.query(`
    SELECT profesional_id, nombre_completo FROM ${entidad}
    WHERE id = $1 ${condicionActiva} FOR UPDATE
  `, [solicitudId]);
  if (!solicitud) throw new RecursoNoEncontradoError(origen === 'expediente' ? 'Expediente no encontrado.' : 'Solicitud activa no encontrada.');
  if (profesional) {
    const [asignado]: { id: number }[] = await manager.query(`
      SELECT id FROM profesionales WHERE id = $1 AND usuario_id = $2 AND activo = TRUE FOR SHARE
    `, [solicitud.profesional_id, usuarioId]);
    if (!asignado) throw new RecursoNoEncontradoError(origen === 'expediente' ? 'Expediente asignado no encontrado.' : 'Solicitud asignada no encontrada.');
  }
  const [existente]: { existe: boolean }[] = await manager.query(`
    SELECT EXISTS (
      SELECT 1 FROM ${tabla} enlace
      JOIN psi_respuestas_pruebas registro ON registro.id = enlace.respuesta_id
      WHERE enlace.${campo} = $1 AND registro.prueba_id = $2
        AND registro.activo = TRUE
    ) AS existe
  `, [solicitudId, pruebaId]);
  if (existente.existe) throw new ConflictException(`Ya existe una aplicación activa de este test en ${origen === 'expediente' ? 'el expediente' : 'la solicitud'}.`);
  const periodos: { id: number }[] = await manager.query(`
    SELECT id FROM m_periodos WHERE es_actual = TRUE AND activo = TRUE FOR SHARE
  `);
  if (periodos.length !== 1) throw new DatosInvalidosError('Debe existir un único período actual activo para guardar el test.');
  return { periodoId: periodos[0].id, nombreSolicitante: solicitud.nombre_completo };
}

export async function guardarTestSolicitud(
  manager: EntityManager, solicitudId: number, pruebaId: number, respuestas: RespuestaPrueba[],
  usuarioId: number, profesional = false, origen: OrigenTest = 'solicitud',
): Promise<number> {
  const { periodoId } = await validarNuevaAplicacion(manager, solicitudId, pruebaId, usuarioId, profesional, origen);
  return guardarRespuestasPrueba(manager, pruebaId, solicitudId, periodoId, respuestas, usuarioId, origen);
}
