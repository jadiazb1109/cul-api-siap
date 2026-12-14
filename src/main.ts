import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configurarSwagger } from './swagger/swagger';
import { DataSource } from 'typeorm';
import { sincronizarInventario } from './infrastructure/db/sincronizar-inventario';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  await app.get(DataSource).transaction(manager => sincronizarInventario(manager));
  app.setGlobalPrefix('api', {
    exclude: [
      { path: '', method: RequestMethod.GET },
      { path: '/', method: RequestMethod.GET },
    ],
  });
  const allowedOrigins = new Set([
    'http://2.24.87.63',
    'https://2.24.87.63',
    'http://erp-soft.dev',
    'https://erp-soft.dev',
  ]);
  app.enableCors({
    origin: (origin: string | undefined, callback: (error: Error | null, allowed: boolean) => void) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      const local = /^https?:\/\/localhost(?::(\d{1,5}))?$/i.exec(origin);
      const port = local?.[1] === undefined ? undefined : Number(local[1]);
      callback(null, !!local && (port === undefined || (port >= 1 && port <= 65535)));
    },
  });
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }));
  configurarSwagger(app);
  await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}

void bootstrap();
