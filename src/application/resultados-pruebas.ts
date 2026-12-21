import { EntityManager } from 'typeorm';
import { DatosInvalidosError, RecursoNoEncontradoError } from '../common/errors/aplicacion.errors';

interface PruebaRealizada {
  id: number;
  prueba_id: number;
  nombre: string | null;
  fecha: string;
  interpretacion: string | null;
}

interface Escala {
  id: number;
  nombre: string;
  maximo: number;
  pregunta_id: number | null;
  pregunta_prueba_id: number | null;
  valores_opciones: (string | null)[] | null;
}

interface Rango {
  escala_id: number;
  nombre: string;
  minimo: number;
  maximo: number;
}

export type OrigenTest = 'solicitud' | 'expediente';

function origenTest(origen: OrigenTest) {
  return origen === 'expediente'
    ? { entidad: 'expedientes', tabla: 'expedientes_psi_respuestas_pruebas', campo: 'expediente_id', invitacion: 'expediente_respuesta_id', nombre: 'el expediente' }
    : { entidad: 'solicitudes_asesorias', tabla: 'solicitudes_psi_respuestas_pruebas', campo: 'solicitud_id', invitacion: 'solicitud_respuesta_id', nombre: 'la solicitud' };
}

export async function listarPruebasRealizadas(manager: EntityManager, solicitudId: number, origen: OrigenTest = 'solicitud') {
  const config = origenTest(origen);
  const [solicitud]: { existe: boolean }[] = await manager.query(
    `SELECT EXISTS (SELECT 1 FROM ${config.entidad} WHERE id = $1) AS existe`, [solicitudId],
  );
  if (!solicitud.existe) throw new RecursoNoEncontradoError(`No existe ${config.nombre}.`);
  return manager.query(`
    SELECT registro.id, registro.activo, prueba.nombre, periodo.descripcion AS periodo, usuario.usuario AS usuario,
      invitacion.correo_destinatario,
      (registro.activo IS TRUE AND prueba.activo IS TRUE) AS eliminable,
      EXISTS (SELECT 1 FROM psi_respuestas_pruebas_preguntas detalle WHERE detalle.respuesta_prueba_id = registro.id) AS realizada,
      to_char(registro.fecha, 'YYYY-MM-DD HH24:MI') AS fecha
    FROM ${config.tabla} enlace
    JOIN psi_respuestas_pruebas registro ON registro.id = enlace.respuesta_id
    JOIN psi_pruebas prueba ON prueba.id = registro.prueba_id
    JOIN m_periodos periodo ON periodo.id = registro.periodo_id
    LEFT JOIN usuarios usuario ON usuario.id = registro.usuario_id
    LEFT JOIN psi_invitaciones_pruebas invitacion ON invitacion.${config.invitacion} = enlace.id
    WHERE enlace.${config.campo} = $1
    ORDER BY registro.fecha DESC, registro.id DESC
  `, [solicitudId]);
}

export async function consultarRespuestasPrueba(manager: EntityManager, solicitudId: number, respuestaId: number, origen: OrigenTest = 'solicitud') {
  const config = origenTest(origen);
  const [prueba]: { nombre: string | null; prueba_id: number }[] = await manager.query(`
    SELECT prueba.nombre, prueba.id AS prueba_id
    FROM ${config.tabla} enlace
    JOIN psi_respuestas_pruebas registro ON registro.id = enlace.respuesta_id
    JOIN psi_pruebas prueba ON prueba.id = registro.prueba_id
    WHERE enlace.${config.campo} = $1 AND registro.id = $2
  `, [solicitudId, respuestaId]);
  if (!prueba) throw new RecursoNoEncontradoError(`La prueba no está disponible para ${config.nombre}.`);
  const respuestas: { pregunta: string; respuesta: string; valor: string | null; prueba_id: number }[] = await manager.query(`
    SELECT pregunta.pregunta, opcion.respuesta, detalle.valor, pregunta.prueba_id
    FROM psi_respuestas_pruebas_preguntas detalle
    JOIN psi_pruebas_preguntas_respuestas opcion ON opcion.id = detalle.respuesta_id
    JOIN psi_pruebas_preguntas pregunta ON pregunta.id = opcion.pregunta_id
    WHERE detalle.respuesta_prueba_id = $1
    ORDER BY pregunta.orden NULLS LAST, pregunta.id, detalle.id
  `, [respuestaId]);
  if (respuestas.some(item => typeof item.pregunta !== 'string' || typeof item.respuesta !== 'string' ||
      item.prueba_id !== prueba.prueba_id)) {
    throw new DatosInvalidosError('Las respuestas de la prueba contienen datos inconsistentes.');
  }
  return { nombre: prueba.nombre, respuestas: respuestas.map(({ pregunta, respuesta, valor }) => ({ pregunta, respuesta, valor })) };
}

export async function desactivarPruebaSolicitud(manager: EntityManager, solicitudId: number, respuestaId: number, origen: OrigenTest = 'solicitud'): Promise<void> {
  const config = origenTest(origen);
  const [enlace]: { id: number }[] = await manager.query(`
    SELECT enlace.id FROM ${config.tabla} enlace
    JOIN psi_respuestas_pruebas registro ON registro.id = enlace.respuesta_id
    JOIN psi_pruebas prueba ON prueba.id = registro.prueba_id
    WHERE enlace.${config.campo} = $1 AND registro.id = $2
      AND registro.activo = TRUE AND prueba.activo = TRUE
    FOR UPDATE OF enlace, registro
  `, [solicitudId, respuestaId]);
  if (!enlace) throw new RecursoNoEncontradoError(`La prueba no está disponible para ${config.nombre}.`);
  await manager.query('UPDATE psi_respuestas_pruebas SET activo = FALSE WHERE id = $1', [respuestaId]);
}

export async function consultarResultadoPrueba(manager: EntityManager, solicitudId: number, respuestaId: number, origen: OrigenTest = 'solicitud') {
  const config = origenTest(origen);
  const [prueba]: PruebaRealizada[] = await manager.query(`
    SELECT registro.id, prueba.id AS prueba_id, prueba.nombre, prueba.interpretacion,
      to_char(registro.fecha, 'YYYY-MM-DD HH24:MI') AS fecha
    FROM ${config.tabla} enlace
    JOIN psi_respuestas_pruebas registro ON registro.id = enlace.respuesta_id
    JOIN psi_pruebas prueba ON prueba.id = registro.prueba_id
    WHERE enlace.${config.campo} = $1 AND registro.id = $2
  `, [solicitudId, respuestaId]);
  if (!prueba) throw new RecursoNoEncontradoError(`La prueba no está disponible para ${config.nombre}.`);

  const configuracion: Escala[] = await manager.query(`
    SELECT escala.id, escala.nombre, escala.maximo, pregunta.pregunta_id,
      definicion.prueba_id AS pregunta_prueba_id, opciones.valores_opciones
    FROM psi_pruebas_escalas escala
    LEFT JOIN psi_pruebas_escalas_preguntas pregunta ON pregunta.escala_id = escala.id
    LEFT JOIN psi_pruebas_preguntas definicion ON definicion.id = pregunta.pregunta_id
    LEFT JOIN LATERAL (
      SELECT array_agg(opcion.valor ORDER BY opcion.id) AS valores_opciones
      FROM psi_pruebas_preguntas_respuestas opcion
      WHERE opcion.pregunta_id = pregunta.pregunta_id AND opcion.activo = TRUE
    ) opciones ON TRUE
    WHERE escala.prueba_id = $1
    ORDER BY escala.orden, escala.id, pregunta.pregunta_id
  `, [prueba.prueba_id]);
  if (!configuracion.length) {
    return { id: prueba.id, nombre: prueba.nombre, fecha: prueba.fecha, interpretacion: prueba.interpretacion, escalas: [] };
  }
  const respuestas: { pregunta_id: number | null; prueba_id: number | null; valor: string | null }[] = await manager.query(`
    SELECT pregunta.id AS pregunta_id, pregunta.prueba_id, detalle.valor
    FROM psi_respuestas_pruebas_preguntas detalle
    JOIN psi_pruebas_preguntas_respuestas opcion ON opcion.id = detalle.respuesta_id
    LEFT JOIN psi_pruebas_preguntas pregunta ON pregunta.id = opcion.pregunta_id
    WHERE detalle.respuesta_prueba_id = $1
  `, [respuestaId]);
  const porPregunta = new Map<number, string>();
  for (const respuesta of respuestas) {
    if (respuesta.pregunta_id === null || respuesta.prueba_id !== prueba.prueba_id ||
        respuesta.valor === null || porPregunta.has(respuesta.pregunta_id)) {
      throw new DatosInvalidosError('Las respuestas de la prueba están incompletas o son inconsistentes.');
    }
    porPregunta.set(respuesta.pregunta_id, respuesta.valor);
  }
  const idsEscalas = [...new Set(configuracion.map(escala => escala.id))];
  const rangos: Rango[] = await manager.query(`
    SELECT escala_id, nombre, minimo, maximo FROM psi_pruebas_escalas_rangos
    WHERE escala_id = ANY($1::integer[]) ORDER BY escala_id, minimo
  `, [idsEscalas]);
  const preguntasContadas = new Set<number>();
  const escalas = idsEscalas.map(id => {
    const items = configuracion.filter(item => item.id === id);
    const escala = items[0];
    let puntaje = 0;
    let maximoCalculado = 0;
    for (const item of items) {
      if (item.pregunta_id === null || item.pregunta_prueba_id !== prueba.prueba_id ||
          preguntasContadas.has(item.pregunta_id)) {
        throw new DatosInvalidosError('La configuración de las preguntas de la prueba no es válida.');
      }
      preguntasContadas.add(item.pregunta_id);
      if (!item.valores_opciones?.length || item.valores_opciones.some(opcion =>
        typeof opcion !== 'string' || !/^(0|[1-9]\d*)$/.test(opcion) || !Number.isSafeInteger(Number(opcion)))) {
        throw new DatosInvalidosError('Las opciones de la escala deben tener valores enteros no negativos.');
      }
      const maximoPregunta = Math.max(...item.valores_opciones.map(Number));
      maximoCalculado += maximoPregunta;
      const valor = porPregunta.get(item.pregunta_id);
      if (valor === undefined || !/^(0|[1-9]\d*)$/.test(valor) ||
          !Number.isSafeInteger(Number(valor)) || Number(valor) > maximoPregunta) {
        throw new DatosInvalidosError('Las respuestas de la prueba están incompletas o tienen valores no válidos.');
      }
      puntaje += Number(valor);
    }
    if (!Number.isSafeInteger(maximoCalculado) || maximoCalculado !== escala.maximo) {
      throw new DatosInvalidosError('La configuración de las escalas de la prueba no es válida.');
    }
    const niveles = rangos.filter(rango => rango.escala_id === id);
    let siguiente = 0;
    for (const nivel of niveles) {
      if (nivel.minimo !== siguiente || nivel.maximo < nivel.minimo || nivel.maximo > escala.maximo) {
        throw new DatosInvalidosError('Los rangos de interpretación de la prueba no son válidos.');
      }
      siguiente = nivel.maximo + 1;
    }
    if (siguiente !== escala.maximo + 1) {
      throw new DatosInvalidosError('Los rangos de interpretación de la prueba están incompletos.');
    }
    const nivel = niveles.find(item => puntaje >= item.minimo && puntaje <= item.maximo);
    if (!nivel) throw new DatosInvalidosError('No existe una interpretación para el puntaje de la prueba.');
    return {
      nombre: escala.nombre, puntaje, maximo: escala.maximo, nivel: nivel.nombre,
      rangos: niveles.map(({ nombre, minimo, maximo }) => ({ nombre, minimo, maximo })),
    };
  });
  if (preguntasContadas.size !== porPregunta.size) {
    throw new DatosInvalidosError('Las respuestas de la prueba no coinciden con las escalas configuradas.');
  }
  return { id: prueba.id, nombre: prueba.nombre, fecha: prueba.fecha, interpretacion: prueba.interpretacion, escalas };
}
