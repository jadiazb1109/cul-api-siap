import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { TEMAS_DEVEXTREME } from '../auth/dto/tema.dto';

export const ApiAuth = () => ApiTags('General');

export const ApiSolicitarRecuperacion = () => applyDecorators(
  ApiOperation({ summary: 'Solicitar un código para recuperar la contraseña' }),
  ApiBody({ schema: { type: 'object', required: ['correo'], additionalProperties: false,
    properties: { correo: { type: 'string', format: 'email', maxLength: 150 } } } }),
  ApiOkResponse({ description: 'Respuesta genérica, tanto si el correo existe como si no.' }),
  ApiBadRequestResponse({ description: 'Correo inválido' }),
);

export const ApiConfirmarRecuperacion = () => applyDecorators(
  ApiOperation({ summary: 'Restablecer contraseña con código y cerrar todas las sesiones' }),
  ApiBody({ schema: { type: 'object', required: ['correo', 'codigo_seguridad', 'clave_nueva'], additionalProperties: false,
    properties: {
      correo: { type: 'string', format: 'email', maxLength: 150 },
      codigo_seguridad: { type: 'string', pattern: '^[0-9]{6}$' },
      clave_nueva: { type: 'string', minLength: 8, maxLength: 72, format: 'password',
        description: 'Requiere mayúscula, minúscula y número; admite símbolos y hasta 72 bytes UTF-8.' },
    } } }),
  ApiNoContentResponse({ description: 'Contraseña restablecida y sesiones cerradas' }),
  ApiBadRequestResponse({ description: 'Código inválido, expirado o datos inválidos' }),
);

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
      required: ['access_token', 'token_type', 'expires_in', 'tema_dx'],
      properties: {
        access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
        token_type: { type: 'string', example: 'Bearer' },
        expires_in: { type: 'string', example: '1h' },
        tema_dx: { type: 'string', nullable: true, example: 'softblue' },
      },
    },
  }),
  ApiBadRequestResponse({ description: 'Datos de login inválidos' }),
  ApiUnauthorizedResponse({ description: 'Usuario o clave inválidos, o usuario inactivo' }),
);

export const ApiObtenerTema = () => applyDecorators(
  ApiBearerAuth('bearer'),
  ApiOperation({ summary: 'Consultar el estilo del usuario autenticado' }),
  ApiOkResponse({
    schema: { type: 'object', required: ['tema_dx'], properties: { tema_dx: { type: 'string', nullable: true } } },
  }),
  ApiUnauthorizedResponse({ description: 'Token inválido, expirado o usuario inactivo' }),
);

export const ApiActualizarTema = () => applyDecorators(
  ApiBearerAuth('bearer'),
  ApiOperation({ summary: 'Actualizar el estilo del usuario autenticado' }),
  ApiBody({
    schema: {
      type: 'object',
      required: ['tema_dx'],
      additionalProperties: false,
      properties: { tema_dx: { type: 'string', enum: TEMAS_DEVEXTREME, example: 'softblue' } },
    },
  }),
  ApiOkResponse({
    schema: { type: 'object', required: ['tema_dx'], properties: { tema_dx: { type: 'string', enum: TEMAS_DEVEXTREME } } },
  }),
  ApiBadRequestResponse({ description: 'Estilo inválido' }),
  ApiUnauthorizedResponse({ description: 'Token inválido, expirado o usuario inactivo' }),
);

export const ApiCambiarClave = () => applyDecorators(
  ApiBearerAuth('bearer'),
  ApiOperation({ summary: 'Cambiar la contraseña del usuario autenticado y cerrar todas sus sesiones' }),
  ApiBody({
    schema: {
      type: 'object',
      required: ['clave_actual', 'clave_nueva'],
      additionalProperties: false,
      properties: {
        clave_actual: { type: 'string', minLength: 1, maxLength: 255, format: 'password' },
        clave_nueva: { type: 'string', minLength: 8, maxLength: 72, format: 'password',
          description: 'Requiere mayúscula, minúscula y número; admite símbolos y hasta 72 bytes UTF-8.' },
      },
    },
  }),
  ApiNoContentResponse({ description: 'Contraseña actualizada y sesiones cerradas' }),
  ApiBadRequestResponse({ description: 'Contraseña actual incorrecta o contraseña nueva inválida' }),
  ApiUnauthorizedResponse({ description: 'Token inválido, sesión finalizada o usuario inactivo' }),
);
