import { ServiceUnavailableException } from '@nestjs/common';

const origenesPorAmbiente: Record<string, string> = {
  LOCAL: 'http://localhost:8081',
  DEV: 'https://cul-app-siap-dev.erp-soft.dev',
  DEVELOPMENT: 'https://cul-app-siap-dev.erp-soft.dev',
  PROD: 'https://cul-app-siap.erp-soft.dev',
  PRODUCTION: 'https://cul-app-siap.erp-soft.dev',
};

export function obtenerOrigenApp(): string {
  const configurado = process.env.SIAP_APP_URL || origenesPorAmbiente[(process.env.NODE_ENV || '').toUpperCase()];
  if (!configurado) throw new ServiceUnavailableException('No está configurado el origen público de la aplicación.');
  let url: URL;
  try { url = new URL(configurado); } catch { throw new ServiceUnavailableException('El origen público de la aplicación no es válido.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
    throw new ServiceUnavailableException('El origen público de la aplicación no es válido.');
  }
  return url.origin;
}
