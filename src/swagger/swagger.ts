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
    .build();

  const documento = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, documento, {
    customSiteTitle: `${ambiente} - SIAP - API - Swagger UI`,
  });
}
