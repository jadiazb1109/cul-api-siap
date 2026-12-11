import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function configurarSwagger(app: INestApplication): void {

  const ambiente = (process.env.NODE_ENV ?? 'LOCAL').toUpperCase();

  const config = new DocumentBuilder()
    .setTitle(`Swagger UI - ${ambiente} - API - SIAP`)
    .setDescription(
      `API de sistema integral de asesoría psicológica. Ambiente: ${ambiente}`,
    )
    .setVersion('1.0.1')    
    .addTag('Health')
    .addTag('General')    
    .addTag('Auditoría')
    .addTag('Departamentos')  
    .addTag('Tipos de identificacion')
    .addTag('Tipos de remision')
    .addTag('Tipos de solicitud')
    .addTag('Periodos')
    .addTag('Permisos')
    .addTag('Poblaciones')
    .addTag('Programas')
    .addTag('Roles')
    .addTag('Usuarios')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Ingrese el token obtenido de POST /auth/login',
      },
      'bearer',
    )
    .build();

  const documento = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, documento, {
    customSiteTitle: `${ambiente} - SIAP - API - Swagger UI`,
  });
}
