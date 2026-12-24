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
import { PeriodoEntity } from './infrastructure/db/entities/periodo.entity';
import { PeriodoRepository } from './infrastructure/repository/periodo.repository';
import { PeriodosUseCase } from './application/periodos.use-case';
import { PERIODO_REPOSITORY } from './domain/periodo';
import { PeriodosController } from './routes/periodos.controller';
import { TipoRemisionEntity } from './infrastructure/db/entities/tipo-remision.entity';
import { TipoRemisionRepository } from './infrastructure/repository/tipo-remision.repository';
import { TiposRemisionUseCase } from './application/tipos-remision.use-case';
import { TIPO_REMISION_REPOSITORY } from './domain/tipo-remision';
import { TiposRemisionController } from './routes/tipos-remision.controller';
import { PoblacionEntity } from './infrastructure/db/entities/poblacion.entity';
import { PoblacionRepository } from './infrastructure/repository/poblacion.repository';
import { PoblacionesUseCase } from './application/poblaciones.use-case';
import { POBLACION_REPOSITORY } from './domain/poblacion';
import { PoblacionesController } from './routes/poblaciones.controller';
import { ProgramaEntity } from './infrastructure/db/entities/programa.entity';
import { ProgramaRepository } from './infrastructure/repository/programa.repository';
import { ProgramasUseCase } from './application/programas.use-case';
import { PROGRAMA_REPOSITORY } from './domain/programa';
import { ProgramasController } from './routes/programas.controller';
import { DepartamentoEntity } from './infrastructure/db/entities/departamento.entity';
import { DepartamentoRepository } from './infrastructure/repository/departamento.repository';
import { DepartamentosUseCase } from './application/departamentos.use-case';
import { DEPARTAMENTO_REPOSITORY } from './domain/departamento';
import { DepartamentosController } from './routes/departamentos.controller';
import { TipoIdentificacionEntity } from './infrastructure/db/entities/tipo-identificacion.entity';
import { TipoIdentificacionRepository } from './infrastructure/repository/tipo-identificacion.repository';
import { TiposIdentificacionUseCase } from './application/tipos-identificacion.use-case';
import { TIPO_IDENTIFICACION_REPOSITORY } from './domain/tipo-identificacion';
import { TiposIdentificacionController } from './routes/tipos-identificacion.controller';
import { RolEntity } from './infrastructure/db/entities/rol.entity';
import { RolRepository } from './infrastructure/repository/rol.repository';
import { RolesUseCase } from './application/roles.use-case';
import { ROL_REPOSITORY } from './domain/rol';
import { RolesController } from './routes/roles.controller';
import { UsuarioRolEntity } from './infrastructure/db/entities/usuario-rol.entity';
import { UsuariosRolesUseCase } from './application/usuarios-roles.use-case';
import { UsuariosController } from './routes/usuarios.controller';
import { UsuariosUseCase } from './application/usuarios.use-case';
import { PaginaEntity } from './infrastructure/db/entities/pagina.entity';
import { PermisoEntity } from './infrastructure/db/entities/permiso.entity';
import { RolPermisoEntity } from './infrastructure/db/entities/rol-permiso.entity';
import { RolesPermisosUseCase } from './application/roles-permisos.use-case';
import { PermisosController } from './routes/permisos.controller';
import { CorreoService } from './infrastructure/mail/correo.service';
import { NotificacionCitaService } from './application/notificacion-cita.service';
import { AuditoriaUseCase } from './application/auditoria.use-case';
import { AuditoriaController } from './routes/auditoria.controller';
import { PermisosUsuarioUseCase } from './application/permisos-usuario.use-case';
import { PermisosUsuarioController } from './routes/permisos-usuario.controller';
import { PermisosGuard } from './auth/permisos.guard';
import { PrioridadEntity } from './infrastructure/db/entities/prioridad.entity';
import { PrioridadRepository } from './infrastructure/repository/prioridad.repository';
import { PrioridadesUseCase } from './application/prioridades.use-case';
import { PRIORIDAD_REPOSITORY } from './domain/prioridad';
import { PrioridadesController } from './routes/prioridades.controller';
import { CargoEntity } from './infrastructure/db/entities/cargo.entity';
import { CargoRepository } from './infrastructure/repository/cargo.repository';
import { CargosUseCase } from './application/cargos.use-case';
import { CARGO_REPOSITORY } from './domain/cargo';
import { CargosController } from './routes/cargos.controller';
import { ProfesionalEntity } from './infrastructure/db/entities/profesional.entity';
import { ProfesionalRepository } from './infrastructure/repository/profesional.repository';
import { ProfesionalesUseCase } from './application/profesionales.use-case';
import { PROFESIONAL_REPOSITORY } from './domain/profesional';
import { ProfesionalesController } from './routes/profesionales.controller';
import { TipoDocumentoEntity } from './infrastructure/db/entities/tipo-documento.entity';
import { TipoDocumentoRepository } from './infrastructure/repository/tipo-documento.repository';
import { TiposDocumentoUseCase } from './application/tipos-documento.use-case';
import { TIPO_DOCUMENTO_REPOSITORY } from './domain/tipo-documento';
import { TiposDocumentoController } from './routes/tipos-documento.controller';
import { SolicitudAsesoriaEntity } from './infrastructure/db/entities/solicitud-asesoria.entity';
import { SolicitudesAsesoriaUseCase } from './application/solicitudes-asesoria.use-case';
import { SolicitudesAsesoriaController } from './routes/solicitudes-asesoria.controller';
import { MotivoSolicitudEntity } from './infrastructure/db/entities/motivo-solicitud.entity';
import { MotivoSolicitudRepository } from './infrastructure/repository/motivo-solicitud.repository';
import { MotivosSolicitudUseCase } from './application/motivos-solicitud.use-case';
import { MOTIVO_SOLICITUD_REPOSITORY } from './domain/motivo-solicitud';
import { MotivosSolicitudController } from './routes/motivos-solicitud.controller';
import { SolicitudDocumentoEntity } from './infrastructure/db/entities/solicitud-documento.entity';
import { SolicitudesDocumentosUseCase } from './application/solicitudes-documentos.use-case';
import { SolicitudesDocumentosController } from './routes/solicitudes-documentos.controller';
import { EstadoSolicitudEntity } from './infrastructure/db/entities/estado-solicitud.entity';
import { EstadoSolicitudRepository } from './infrastructure/repository/estado-solicitud.repository';
import { EstadosSolicitudUseCase } from './application/estados-solicitud.use-case';
import { ESTADO_SOLICITUD_REPOSITORY } from './domain/estado-solicitud';
import { EstadosSolicitudController } from './routes/estados-solicitud.controller';
import { CatalogosGestionUseCase } from './application/catalogos-gestion.use-case';
import { EstadosCitaController, EstadosExpedienteController, ResultadosGestionController, TiposContactoController, TiposGestionController } from './routes/catalogos-gestion.controller';
import { SolicitudesCitasUseCase } from './application/solicitudes-citas.use-case';
import { SolicitudesGestionesUseCase } from './application/solicitudes-gestiones.use-case';
import { SolicitudesGestionesController } from './routes/solicitudes-gestiones.controller';
import { ProfesionalActualUseCase } from './application/profesional-actual.use-case';
import { ProfesionalActualController } from './routes/profesional-actual.controller';
import { AgendaController } from './routes/agenda.controller';
import { EstadosCivilController, GenerosController, ParentescosController } from './routes/catalogos-persona.controller';
import { ExpedientesController } from './routes/expedientes.controller';
import { ExpedientesUseCase } from './application/expedientes.use-case';
import { DocumentosArchivoService } from './infrastructure/storage/documentos-archivo.service';
import { ExpedientesDocumentosUseCase } from './application/expedientes-documentos.use-case';
import { ExpedientesDocumentosController } from './routes/expedientes-documentos.controller';
import { ExpedientesCitasUseCase } from './application/expedientes-citas.use-case';
import { ExpedientesGestionesUseCase } from './application/expedientes-gestiones.use-case';
import { ExpedientesGestionesController } from './routes/expedientes-gestiones.controller';
import { NotificacionesUseCase } from './application/notificaciones.use-case';
import { NotificacionesController } from './routes/notificaciones.controller';
import { RemisionesExternasUseCase } from './application/remisiones-externas.use-case';
import { RemisionesExternasController } from './routes/remisiones-externas.controller';
import { RemisionesExternasDocumentosUseCase } from './application/remisiones-externas-documentos.use-case';
import { RemisionesExternasDocumentosController } from './routes/remisiones-externas-documentos.controller';
import { ProfesionalRemisionesExternasController, ProfesionalRemisionesGuard } from './routes/profesional-remisiones-externas.controller';
import { ExpedientesTestUseCase } from './application/expedientes-test.use-case';
import { ExpedientesTestController, ProfesionalExpedientesTestController } from './routes/expedientes-test.controller';
import { SesionesCspUseCase } from './application/sesiones-csp.use-case';
import { AccesoCspGuard, AccesoSesionesCspGuard, EstadosSesionesCspController, SesionesCspController } from './routes/sesiones-csp.controller';
import { CspDocumentosUseCase } from './application/csp-documentos.use-case';
import { CspDocumentosController } from './routes/csp-documentos.controller';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => dataSource.options,
      dataSourceFactory: () => dataSource.initialize(),
    }),
    TypeOrmModule.forFeature([TipoSolicitudEntity, TipoRemisionEntity, PeriodoEntity, PoblacionEntity, ProgramaEntity, DepartamentoEntity, PrioridadEntity, CargoEntity, ProfesionalEntity, TipoDocumentoEntity, MotivoSolicitudEntity, EstadoSolicitudEntity, SolicitudAsesoriaEntity, SolicitudDocumentoEntity, TipoIdentificacionEntity, RolEntity, UsuarioEntity, UsuarioRolEntity, PaginaEntity, PermisoEntity, RolPermisoEntity, LogEntity]),
    AuthModule,
  ],
  controllers: [HealthController, GeneralController, TiposSolicitudController, TiposRemisionController, PeriodosController, PoblacionesController, ProgramasController, DepartamentosController, PrioridadesController, CargosController, ProfesionalesController, ProfesionalActualController, ProfesionalRemisionesExternasController, AgendaController, TiposDocumentoController, MotivosSolicitudController, EstadosSolicitudController, TiposGestionController, TiposContactoController, ResultadosGestionController, EstadosCitaController, EstadosExpedienteController, EstadosCivilController, GenerosController, ParentescosController, ExpedientesController, ExpedientesTestController, ProfesionalExpedientesTestController, ExpedientesDocumentosController, ExpedientesGestionesController, SolicitudesDocumentosController, SolicitudesGestionesController, SolicitudesAsesoriaController, TiposIdentificacionController, RolesController, UsuariosController, PermisosController, AuditoriaController, PermisosUsuarioController, NotificacionesController, RemisionesExternasDocumentosController, RemisionesExternasController, EstadosSesionesCspController, SesionesCspController, CspDocumentosController],
  providers: [
    SesionesCspUseCase,
    CspDocumentosUseCase,
    AccesoCspGuard,
    AccesoSesionesCspGuard,
    TiposSolicitudUseCase,
    PeriodosUseCase,
    TiposRemisionUseCase,
    PoblacionesUseCase,
    ProgramasUseCase,
    DepartamentosUseCase,
    PrioridadesUseCase,
    CargosUseCase,
    ProfesionalesUseCase,
    ProfesionalActualUseCase,
    ProfesionalRemisionesGuard,
    TiposDocumentoUseCase,
    MotivosSolicitudUseCase,
    EstadosSolicitudUseCase,
    CatalogosGestionUseCase,
    ExpedientesUseCase,
    ExpedientesTestUseCase,
    DocumentosArchivoService,
    ExpedientesDocumentosUseCase,
    ExpedientesCitasUseCase,
    ExpedientesGestionesUseCase,
    SolicitudesAsesoriaUseCase,
    SolicitudesDocumentosUseCase,
    SolicitudesGestionesUseCase,
    SolicitudesCitasUseCase,
    TiposIdentificacionUseCase,
    RolesUseCase,
    UsuariosRolesUseCase,
    UsuariosUseCase,
    CorreoService,
    NotificacionCitaService,
    RolesPermisosUseCase,
    AuditoriaUseCase,
    PermisosUsuarioUseCase,
    NotificacionesUseCase,
    RemisionesExternasUseCase,
    RemisionesExternasDocumentosUseCase,
    PermisosGuard,
    { provide: APP_FILTER, useClass: AplicacionExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: HttpLogInterceptor },
    { provide: TIPO_SOLICITUD_REPOSITORY, useClass: TipoSolicitudRepository },
    { provide: PERIODO_REPOSITORY, useClass: PeriodoRepository },
    { provide: TIPO_REMISION_REPOSITORY, useClass: TipoRemisionRepository },
    { provide: POBLACION_REPOSITORY, useClass: PoblacionRepository },
    { provide: PROGRAMA_REPOSITORY, useClass: ProgramaRepository },
    { provide: DEPARTAMENTO_REPOSITORY, useClass: DepartamentoRepository },
    { provide: PRIORIDAD_REPOSITORY, useClass: PrioridadRepository },
    { provide: CARGO_REPOSITORY, useClass: CargoRepository },
    { provide: PROFESIONAL_REPOSITORY, useClass: ProfesionalRepository },
    { provide: TIPO_DOCUMENTO_REPOSITORY, useClass: TipoDocumentoRepository },
    { provide: MOTIVO_SOLICITUD_REPOSITORY, useClass: MotivoSolicitudRepository },
    { provide: ESTADO_SOLICITUD_REPOSITORY, useClass: EstadoSolicitudRepository },
    { provide: TIPO_IDENTIFICACION_REPOSITORY, useClass: TipoIdentificacionRepository },
    { provide: ROL_REPOSITORY, useClass: RolRepository },
  ],
})
export class AppModule {}
