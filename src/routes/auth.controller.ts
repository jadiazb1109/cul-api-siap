import { Body, Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { AuthService, LoginResult } from '../auth/auth.service';
import { LoginDto } from '../auth/dto/login.dto';
import { ApiAuth, ApiLogin } from '../swagger/auth.swagger';

@Controller('general/auth')
@ApiAuth()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiLogin()
  login(@Body() dto: LoginDto, @Req() request: Request): Promise<LoginResult> {
    const forwarded = request.headers['x-forwarded-for'];
    const ip = typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : Array.isArray(forwarded)
        ? forwarded[0] ?? ''
        : request.ip ?? request.socket.remoteAddress ?? '';
    return this.authService.login(dto.usuario, dto.clave, ip);
  }
}
