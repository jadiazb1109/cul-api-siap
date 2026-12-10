import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { DatosInvalidosError, RegistroDuplicadoError, RecursoNoEncontradoError } from '../errors/aplicacion.errors';

@Catch(RegistroDuplicadoError, RecursoNoEncontradoError, DatosInvalidosError)
export class AplicacionExceptionFilter implements ExceptionFilter {
  catch(error: RegistroDuplicadoError | RecursoNoEncontradoError | DatosInvalidosError, host: ArgumentsHost): void {
    const status = error instanceof RegistroDuplicadoError
      ? HttpStatus.CONFLICT
      : error instanceof DatosInvalidosError
        ? HttpStatus.BAD_REQUEST
        : HttpStatus.NOT_FOUND;
    host.switchToHttp().getResponse<Response>().status(status).json({
      statusCode: status,
      message: error.message,
      error: status === HttpStatus.CONFLICT ? 'Conflict' : status === HttpStatus.BAD_REQUEST ? 'Bad Request' : 'Not Found',
    });
  }
}
