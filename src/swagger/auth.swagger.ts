import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

export const ApiAuth = () => ApiTags('Autenticación');

export const ApiLogin = () => applyDecorators(
  ApiOperation({ summary: 'Iniciar sesión y obtener un token JWT' }),
  ApiBody({
    schema: {
      type: 'object',
      required: ['usuario', 'clave'],
      additionalProperties: false,
      properties: {
        usuario: { type: 'string', minLength: 1, maxLength: 60, example: 'admin' },
        clave: { type: 'string', minLength: 1, maxLength: 255, example: 'ClaveSegura123!' },
      },
    },
  }),
  ApiOkResponse({
    description: 'Credenciales válidas',
    schema: {
      type: 'object',
      required: ['access_token', 'token_type', 'expires_in'],
      properties: {
        access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
        token_type: { type: 'string', example: 'Bearer' },
        expires_in: { type: 'string', example: '1h' },
      },
    },
  }),
  ApiBadRequestResponse({ description: 'Datos de login inválidos' }),
  ApiUnauthorizedResponse({ description: 'Usuario o clave inválidos, o usuario inactivo' }),
);
