import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsuarioEntity } from './infrastructure/db/entities/usuario.entity';
import { TiposSolicitudUseCase } from './application/tipos-solicitud.use-case';
import { AplicacionExceptionFilter } from './common/filters/aplicacion-exception.filter';
import { TIPO_SOLICITUD_REPOSITORY } from './domain/tipo-solicitud';
import { TipoSolicitudEntity } from './infrastructure/db/entities/tipo-solicitud.entity';
import { dataSource } from './infrastructure/db/postgres';
import { TipoSolicitudRepository } from './infrastructure/repository/tipo-solicitud.repository';
import { GeneralController } from './routes/general.controller';
import { HealthController } from './routes/health.controller';
import { TiposSolicitudController } from './routes/tipos-solicitud.controller';
import { LogEntity } from './infrastructure/db/entities/log.entity';
import { HttpLogInterceptor } from './common/interceptors/http-log.interceptor';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => dataSource.options,
      dataSourceFactory: () => dataSource.initialize(),
    }),
    TypeOrmModule.forFeature([TipoSolicitudEntity, UsuarioEntity, LogEntity]),
    AuthModule,
  ],
  controllers: [HealthController, GeneralController, TiposSolicitudController],
  providers: [
    TiposSolicitudUseCase,
    { provide: APP_FILTER, useClass: AplicacionExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: HttpLogInterceptor },
    { provide: TIPO_SOLICITUD_REPOSITORY, useClass: TipoSolicitudRepository },
  ],
})
export class AppModule {}
