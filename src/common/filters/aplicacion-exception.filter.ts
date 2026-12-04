import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { RegistroDuplicadoError, RecursoNoEncontradoError } from '../errors/aplicacion.errors';

@Catch(RegistroDuplicadoError, RecursoNoEncontradoError)
export class AplicacionExceptionFilter implements ExceptionFilter {
  catch(error: RegistroDuplicadoError | RecursoNoEncontradoError, host: ArgumentsHost): void {
    const status = error instanceof RegistroDuplicadoError ? HttpStatus.CONFLICT : HttpStatus.NOT_FOUND;
    host.switchToHttp().getResponse<Response>().status(status).json({
      statusCode: status,
      message: error.message,
      error: status === HttpStatus.CONFLICT ? 'Conflict' : 'Not Found',
    });
  }
}
