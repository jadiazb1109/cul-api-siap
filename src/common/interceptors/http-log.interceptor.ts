import { CallHandler, ExecutionContext, HttpException, HttpStatus, Injectable, InternalServerErrorException, NestInterceptor } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Request, Response } from 'express';
import { Observable, catchError, map } from 'rxjs';
import { throwError } from 'rxjs';
import { EntityNotFoundError, QueryFailedError, Repository } from 'typeorm';
import { DatosInvalidosError, RegistroDuplicadoError, RecursoNoEncontradoError } from '../errors/aplicacion.errors';
import { LogEntity } from '../../infrastructure/db/entities/log.entity';

interface JwtUsuario {
  sub: number;
}

@Injectable()
export class HttpLogInterceptor implements NestInterceptor {
  constructor(
    @InjectRepository(LogEntity) private readonly logs: Repository<LogEntity>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request & { usuario?: JwtUsuario }>();
    const response = http.getResponse<Response>();

    return next.handle().pipe(
      map((body) => {
        void this.guardar(request, response.statusCode ?? HttpStatus.OK, body, null);
        return body;
      }),
      catchError((error: unknown) => {
        const sensible = this.esSolicitudAsesoria(request);
        const errorInesperado = sensible && !(error instanceof HttpException) &&
          !(error instanceof DatosInvalidosError) && !(error instanceof RecursoNoEncontradoError) &&
          !(error instanceof RegistroDuplicadoError);
        const statusCode = errorInesperado ? HttpStatus.INTERNAL_SERVER_ERROR : this.obtenerStatusCode(error);
        void this.guardar(request, statusCode, null, error);
        if (errorInesperado) {
          const code = error instanceof QueryFailedError
            ? (error.driverError as { code?: string } | undefined)?.code : undefined;
          console.error('Error al procesar solicitud de asesoría', error instanceof Error ? error.name : 'Error desconocido', code);
          return throwError(() => new InternalServerErrorException('No fue posible procesar la solicitud'));
        }
        return throwError(() => error);
      }),
    );
  }

  private obtenerStatusCode(error: unknown): number {
    if (error instanceof HttpException) return error.getStatus();
    if (error instanceof RecursoNoEncontradoError) return HttpStatus.NOT_FOUND;
    if (error instanceof RegistroDuplicadoError) return HttpStatus.CONFLICT;
    if (error instanceof DatosInvalidosError) return HttpStatus.BAD_REQUEST;
    if (error instanceof QueryFailedError) {
      const code = (error.driverError as { code?: string } | undefined)?.code;
      if (code === '23505' || code === '23503') return HttpStatus.CONFLICT;
      if (code === '23502' || code === '22P02') return HttpStatus.BAD_REQUEST;
    }
    if (error instanceof EntityNotFoundError) return HttpStatus.NOT_FOUND;
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private async guardar(
    request: Request & { usuario?: JwtUsuario },
    statusCode: number,
    responseBody: unknown,
    error: unknown,
  ): Promise<void> {
    try {
      const datosSensibles = this.esSolicitudAsesoria(request);
      await this.logs.save(this.logs.create({
        usuario_id: request.usuario?.sub ?? null,
        method: request.method.slice(0, 12),
        path: datosSensibles ? this.rutaSolicitudAsesoria(request) : request.originalUrl?.slice(0, 255) ?? request.url.slice(0, 255),
        status_code: statusCode,
        request_body: datosSensibles ? '[Contenido de solicitud omitido]' : this.serializarRedactado(request.body),
        response_body: datosSensibles ? null : error === null
          ? request.method === 'GET' && /^\/api\/admin\/auditoria(?:\/|$)/.test(request.path)
            ? '[Respuesta de auditoría omitida]'
            : this.serializarRedactado(responseBody)
          : null,
        error_body: error === null ? null : datosSensibles ? '[Detalle de error omitido]' : this.serializarRedactado(this.serializarError(error)),
        ip_address: this.obtenerIp(request).slice(0, 64),
        user_agent: String(request.headers['user-agent'] ?? '').slice(0, 255),
      }));
    } catch (databaseError) {
      if (this.esSolicitudAsesoria(request)) {
        const code = databaseError instanceof QueryFailedError
          ? (databaseError.driverError as { code?: string } | undefined)?.code : undefined;
        console.error('No fue posible guardar el log HTTP de asesoría', code);
      } else {
        console.error('No fue posible guardar el log HTTP', databaseError);
      }
    }
  }

  private esSolicitudAsesoria(request: Request): boolean {
    return /^\/api\/(?:general|admin)\/solicitudes-asesoria(?:\/|$|-opciones\/?$)/i.test(request.path) ||
      /^\/api\/admin\/profesional\/(?:solicitudes|citas|remisiones-externas|expedientes|sesiones-csp)(?:\/|$)/i.test(request.path) ||
      /^\/api\/admin\/expedientes(?:\/|$|-opciones\/?$)/i.test(request.path) ||
      /^\/api\/admin\/remisiones-externas(?:\/|$)/i.test(request.path) ||
      /^\/api\/admin\/sesiones-csp(?:\/|$)/i.test(request.path) ||
      /^\/api\/admin\/agenda\/citas(?:\/|$)/i.test(request.path);
  }

  private rutaSolicitudAsesoria(request: Request): string {
    const path = request.path.toLowerCase();
    if (/^\/api\/admin\/expedientes(?:\/|$|-opciones\/?$)/.test(path)) {
      return path.endsWith('-opciones') ? '/api/admin/expedientes-opciones' : '/api/admin/expedientes/:id';
    }
    if (/^\/api\/admin\/remisiones-externas(?:\/|$)/.test(path)) {
      if (/\/(?:expedientes|opciones)\/?$/.test(path)) return path.replace(/\/$/, '');
      return '/api/admin/remisiones-externas/:id';
    }
    if (/^\/api\/admin\/profesional\/remisiones-externas(?:\/|$)/.test(path)) {
      return '/api/admin/profesional/remisiones-externas';
    }
    if (/^\/api\/admin\/(?:profesional\/)?sesiones-csp(?:\/|$)/.test(path)) {
      return path.startsWith('/api/admin/profesional/') ? '/api/admin/profesional/sesiones-csp' : '/api/admin/sesiones-csp';
    }
    if (/^\/api\/admin\/agenda\/citas(?:\/|$)/.test(path)) return '/api/admin/agenda/citas';
    if (/^\/api\/admin\/profesional\/(?:solicitudes|citas|expedientes)\/?$/.test(path)) return path.replace(/\/$/, '');
    if (/^\/api\/admin\/profesional\/citas\/\d+\/gestion\/?$/.test(path)) return '/api/admin/profesional/citas/:id/gestion';
    const base = path.startsWith('/api/general/') ? '/api/general/solicitudes-asesoria' : '/api/admin/solicitudes-asesoria';
    if (path.endsWith('-opciones') || path.endsWith('-opciones/')) return base + '-opciones';
    const resto = path.slice(base.length).replace(/^\/+|\/+$/g, '');
    return resto ? base + '/:id' : base;
  }

  private obtenerIp(request: Request): string {
    const forwarded = request.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
    if (Array.isArray(forwarded)) return forwarded[0] ?? '';
    return request.ip ?? request.socket.remoteAddress ?? '';
  }

  private serializarError(error: unknown): unknown {
    if (error instanceof QueryFailedError) {
      const driverError = error.driverError as {
        code?: string;
        detail?: string;
        hint?: string;
        table?: string;
        column?: string;
        constraint?: string;
        where?: string;
      } | undefined;

      return {
        type: 'database',
        name: error.name,
        message: error.message,
        code: driverError?.code,
        detail: driverError?.detail,
        hint: driverError?.hint,
        table: driverError?.table,
        column: driverError?.column,
        constraint: driverError?.constraint,
        query: error.query,
        parameters: error.parameters,
      };
    }
    if (error instanceof EntityNotFoundError) {
      const entityClass = typeof error.entityClass === 'function'
        ? error.entityClass.name
        : String(error.entityClass);
      return {
        type: 'database',
        name: error.name,
        message: error.message,
        entity: entityClass,
        criteria: error.criteria,
      };
    }
    if (error instanceof HttpException) {
      return {
        name: error.name,
        message: error.message,
        response: error.getResponse(),
      };
    }
    if (error instanceof Error) {
      return { name: error.name, message: error.message };
    }
    return error;
  }

  private serializarRedactado(value: unknown): string | null {
    if (value === undefined) return null;
    if (typeof value === 'string') return this.redactarTexto(value);

    try {
      const redacted = this.redactarObjeto(value);
      return JSON.stringify(redacted);
    } catch {
      return '[No serializable]';
    }
  }

  private redactarTexto(value: string): string {
    const patrones = ['authorization', 'cookie', 'clave', 'password', 'access_token', 'refresh_token', 'codigo_seguridad'];
    const lower = value.toLowerCase();
    if (patrones.every((patron) => !lower.includes(patron))) return value.slice(0, 65535);
    return '[Contenido redactado]';
  }

  private redactarObjeto(value: unknown): unknown {
    if (Array.isArray(value)) return value.map((item) => this.redactarObjeto(item));
    if (value !== null && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          key,
          /^(clave(?:[_-].*)?|password|pass|authorization|cookie|access[_-]?token|refresh[_-]?token|codigo[_-]?seguridad)$/i.test(key)
            ? '[Redactado]'
            : this.redactarObjeto(item),
        ]),
      );
    }
    return value;
  }
}
