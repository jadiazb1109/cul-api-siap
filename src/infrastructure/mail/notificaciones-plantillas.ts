const solicitud = [
  'id', 'tipo_solicitud', 'poblacion', 'programa', 'departamento',
  'nombre_completo', 'tipo_identificacion', 'numero_identificacion',
  'correo', 'telefono', 'observaciones',
];

const variables: Record<string, string[]> = {
  solicitud_remision: [...solicitud, 'tipo_remision', 'tipo_remision_id', 'remitente_nombre', 'remitente_cargo', 'remitente_correo', 'remitente_telefono'],
  solicitud_voluntaria: [...solicitud],
  test_pendiente: ['solicitante', 'prueba', 'enlace'],
  usuario_creado: ['nombre', 'usuario', 'clave', 'enlace'],
  usuario_clave_restablecida: ['nombre', 'usuario', 'clave', 'enlace'],
  cita: ['evento', 'solicitante', 'fecha_inicio', 'fecha_fin', 'fecha_cita', 'hora_inicio', 'hora_fin', 'profesional'],
  remision_externa: [
    'id', 'fecha', 'expediente_id', 'periodo_id', 'periodo', 'eps_id', 'eps',
    'eps_contacto', 'eps_telefono', 'eps_correo', 'tipo_identificacion_id',
    'tipo_identificacion', 'numero_identificacion', 'lugar_expedicion_identificacion',
    'nombre_completo', 'correo', 'telefono', 'fecha_nacimiento', 'genero_id', 'genero',
    'acudiente_nombre_completo', 'acudiente_telefono', 'acudiente_parentesco_id', 'acudiente_parentesco',
    'motivo_id', 'motivo', 'motivo_descripcion', 'activo', 'usuario_id', 'usuario',
    'created_at', 'updated_at',
  ],
};

export function variablesPlantillaNotificacion(codigo: string | null): string[] {
  return codigo && variables[codigo] ? [...variables[codigo]] : [];
}

const obligatorias: Record<string, string[]> = {
  test_pendiente: ['enlace'],
  usuario_creado: ['usuario', 'clave'],
  usuario_clave_restablecida: ['clave'],
  cita: ['evento', 'profesional'],
};

export function validarPlantillaNotificacion(codigo: string | null, plantilla: string, activo: boolean): string | null {
  const permitidas = codigo ? variables[codigo] : undefined;
  if (!permitidas) return null;
  if (activo && !plantilla.trim()) return 'La plantilla de una notificación activa no puede estar vacía.';
  for (const coincidencia of plantilla.matchAll(/\{\{([^{}]+)\}\}/g)) {
    if (!permitidas.includes(coincidencia[1])) return `Variable de plantilla desconocida: ${coincidencia[1]}.`;
  }
  if (activo && codigo) {
    for (const variable of obligatorias[codigo] ?? []) {
      if (!plantilla.includes(`{{${variable}}}`)) return `La plantilla debe incluir {{${variable}}}.`;
    }
    if (codigo === 'cita') {
      const formatoAnterior = ['fecha_inicio', 'fecha_fin'].every(variable => plantilla.includes(`{{${variable}}}`));
      const formatoSeparado = ['fecha_cita', 'hora_inicio', 'hora_fin'].every(variable => plantilla.includes(`{{${variable}}}`));
      if (!formatoAnterior && !formatoSeparado) {
        return 'La plantilla debe incluir {{fecha_cita}}, {{hora_inicio}} y {{hora_fin}}, o bien {{fecha_inicio}} y {{fecha_fin}}.';
      }
    }
  }
  return null;
}
