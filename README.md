# API SIAP

API NestJS con PostgreSQL. El módulo de tipos de solicitud separa dominio y
puerto de repositorio, caso de uso y adaptadores HTTP y TypeORM.

## Arquitectura

Las capas están en la raíz de `src`:

```text
src/
  application/                  Casos de uso
  common/                       Errores reutilizables y filtros globales
  domain/                       Modelos y puertos de repositorio
  infrastructure/db/postgres.ts Configuración compartida del datasource
  infrastructure/db/entities/  Entidades TypeORM
  infrastructure/db/migrations/ Migraciones de base de datos
  infrastructure/repository/   Implementaciones de repositorios
  routes/                       Controladores HTTP
  routes/dto/                   DTO de las APIs
  swagger/                      Configuración y documentación de las APIs
  app.module.ts                Configuración e inyección de dependencias
```

Para una nueva funcionalidad, agregar sus componentes en las capas
correspondientes y registrar sus componentes en `app.module.ts`. El dominio
define los contratos y la infraestructura los implementa.

Una migración renombra las columnas de base de datos de citas, períodos,
documentos, sesiones y auditoría a `estado_id`, `usuario_id`, `es_actual` y
`solicitud_id`, según corresponda. Se conservan los datos y los nombres
existentes en los contratos HTTP.

La documentación interactiva está disponible en `http://localhost:3000/api/docs`
cuando la API está en ejecución. Para cada nueva API, agregar sus decoradores
de documentación en `src/swagger` y aplicarlos en su controlador.
Los errores comunes de recurso inexistente y registro duplicado se traducen
globalmente a respuestas HTTP 404 y 409, respectivamente.

`GET /api/admin/auditoria` lista los registros con el nombre de usuario asociado,
sin el agente de usuario ni los cuerpos de solicitud, respuesta y error;
`GET /api/admin/auditoria/:id` devuelve el registro completo. El usuario es
`null` cuando el registro no tiene uno asociado.
Ambos requieren una sesión válida y el permiso `auditoria:ver`; el detalle
requiere también `auditoria:consultar`. Las consultas de auditoría se registran
sin guardar sus cuerpos de respuesta para evitar duplicar los registros.

`GET /api/admin/usuarios/me/permisos` devuelve los permisos activos sin duplicados de
los roles activos del usuario autenticado y las páginas que tienen permisos
configurados. Las operaciones administrativas comprueban su permiso en cada
solicitud; algunas páginas permanecen restringidas hasta configurar sus permisos,
incluidas Profesionales y Expedientes. Las páginas con permisos configurados requieren
`:ver` y el código de la acción, incluso si ese código aún no se ha creado o está inactivo.
La aplicación aplica los cambios de permisos a su interfaz al recargar la página.
La exportación se realiza en el navegador: ocultar el botón no impide copiar los
datos que el usuario ya puede consultar.
El usuario autenticado consulta o actualiza su estilo mediante
`GET` o `PATCH /api/admin/usuarios/me/tema`, y cambia su contraseña mediante
`PATCH /api/admin/usuarios/me/clave`. Estas rutas y la de permisos requieren
sesión válida, sin exigir permisos administrativos de usuarios.
`GET /api/admin/usuarios/me/cargo` consulta el cargo del profesional activo
asociado al usuario autenticado, o devuelve `null` si no tiene uno.

`GET /api/admin/profesional/solicitudes` y `GET /api/admin/profesional/citas`
requieren una sesión válida, sin permisos adicionales. La API identifica al
profesional activo por el usuario de la sesión y devuelve exclusivamente sus
solicitudes y citas activas; si no hay profesional activo devuelve HTTP 403.
`GET /api/admin/profesional/citas/:id/estados` devuelve el historial de una
cita activa asignada al profesional activo de la sesión.
La agenda general usa `GET /api/admin/agenda/opciones` y
`GET /api/admin/agenda/citas?periodo_id=...&profesional_id=...`. Requiere
`solicitudes_citas:ver` o `expedientes_citas:ver` y solo incluye los orígenes
autorizados. Cada cita incluye `origen` y una `clave` que distingue citas de
distintas tablas. El historial de citas de solicitudes activas se consulta en
`GET /api/admin/agenda/citas/:id/estados`; la gestión mediante `GET` y `POST`
en `/api/admin/agenda/citas/:id/gestion` requiere además
`solicitudes_citas:gestion`. Estos permisos permiten consultar y gestionar citas
de cualquier profesional en la agenda general.
Las citas requieren además una solicitud activa e incluyen el usuario que las
registró. Las respuestas de estas rutas
no se guardan en la auditoría. Las acciones de las solicitudes siguen sujetas a
los permisos de sus endpoints existentes.

El catálogo de prioridades usa la página con ID 13 y ruta `admin/prioridades`.
El inventario registra la página y los permisos `prioridades:ver`,
`prioridades:adicionar`, `prioridades:modificar`, `prioridades:consultar` y
`prioridades:exportar`. Los demás roles deben recibirlos según corresponda.
La API permite listar, consultar, crear y modificar prioridades; la baja se
realiza mediante `activo`. La migración crea `m_prioridades` al iniciar la API.

El catálogo de cargos usa la página con ID 14 y ruta `admin/cargos`, con los
permisos `cargos:ver`, `cargos:adicionar`, `cargos:modificar`,
`cargos:consultar` y `cargos:exportar`. La API permite listar, consultar,
crear y modificar cargos; la baja se realiza mediante `activo`. La migración
crea `m_cargos` al iniciar la API.

Estados civiles y géneros usan las páginas 24 y 25, con rutas
`admin/estados-civil` y `admin/generos`. Sus permisos usan los prefijos
`estados_civil` y `generos`, con las acciones `ver`, `adicionar`, `modificar`,
`consultar` y `exportar`. Los diez permisos se asignan al rol 1 mediante el
inventario. Las API permiten listar, consultar, crear y modificar; la baja es
mediante `activo`. La migración crea las tablas vacías `m_estados_civil` y
`m_generos`, con fechas automáticas de creación y actualización.

Estados de expediente usa la página 26 y la ruta `admin/estados-expediente`,
con los permisos `estados_expediente:ver`, `:adicionar`, `:modificar`,
`:consultar` y `:exportar`, asignados al rol 1 mediante el inventario.
La API permite listar, consultar, crear y modificar; la baja es mediante
`activo`. La migración crea la tabla vacía `m_estados_expediente`.

La migración de pruebas psicológicas crea las tablas vacías
`m_psi_tipos_pregunta`, `psi_pruebas`, `psi_pruebas_preguntas` y
`psi_pruebas_preguntas_respuestas`, con las relaciones entre ellas.
Los campos `activo` usan `BOOLEAN`; solo el de tipos de pregunta tiene
valor predeterminado `TRUE`.

Expedientes usa la página 12 y el prefijo `expedientes`, con permisos
`ver`, `adicionar`, `modificar`, `consultar` y `exportar`. Las acciones de
citas, documentos y gestiones usan respectivamente los prefijos
`expedientes_citas`, `expedientes_documentos` y `expedientes_gestiones`.
El inventario asigna los permisos al rol 1. La migración crea las tablas de
expedientes, estados, citas, historial de citas, documentos y gestiones sin
datos iniciales. Antes de registrar expedientes debe existir al menos un
estado de expediente activo, además de los demás catálogos obligatorios.
Cada tipo y número de identificación identifica un único expediente; el usuario
y la fecha se registran automáticamente. Los cambios de estado quedan en el
historial. Las citas de expedientes aparecen también en la agenda del
profesional asignado; sus acciones requieren los permisos correspondientes.
Los cuerpos y errores de las rutas de expedientes y citas de agenda no se
almacenan en la auditoría.
La consulta del expediente organiza los datos, documentos, gestiones, citas
y solicitudes relacionadas en pestañas. Cada pestaña relacionada requiere su
permiso de visualización; las solicitudes corresponden a su `expediente_id`.

Tipos de documentos usa la página 16 y ruta `admin/tipos-documento`, con los
permisos `tipos_documentos:ver`, `tipos_documentos:adicionar`,
`tipos_documentos:modificar`, `tipos_documentos:consultar` y
`tipos_documentos:exportar`. La API permite listar, consultar, crear y modificar
tipos de documentos; la baja se realiza mediante `activo`. La migración crea
`m_tipos_documentos` al iniciar la API.

Profesionales corresponde a la página 15 y requiere los permisos
`profesionales:ver`, `profesionales:adicionar`, `profesionales:modificar`,
`profesionales:consultar` y `profesionales:exportar`. La API crea un solo
profesional por usuario, relacionado con un cargo. La baja se realiza mediante
`activo`. Los endpoints de opciones incluyen usuarios y cargos inactivos para
conservar la visualización de relaciones existentes; la aplicación permite
seleccionar únicamente los activos. La migración crea `profesionales` al iniciar la API.

Motivos de solicitud usa la página 17 y la ruta `admin/motivos-solicitud`, con
los permisos `motivos_solicitud:ver`, `motivos_solicitud:adicionar`,
`motivos_solicitud:modificar`, `motivos_solicitud:consultar` y
`motivos_solicitud:exportar`. La API permite listar, consultar, crear y
modificar motivos; la baja se realiza mediante `activo`. La migración crea
`m_motivos_solicitud` y agrega la relación opcional `motivo_id` a las
solicitudes existentes.

Estados de solicitud usa la página 18 y la ruta `admin/estados-solicitud`.
La API permite listar, consultar, crear y modificar estados; la baja se realiza
mediante `activo`. Requiere `estados_solicitud:ver` y el permiso específico
de cada acción. La migración crea `m_estados_solicitud` con fechas de
auditoría, registra la página y los cinco permisos si faltan, y no los asigna
a roles. Si la página 18 o su ruta pertenecen a otra página, la migración
falla sin sobrescribirla. Al revertir la migración se conservan la página y
los permisos para no eliminar registros o asignaciones preexistentes.
Las solicitudes pueden tener un estado opcional y una descripción del motivo
de hasta 500 caracteres. La migración deja ambos campos nulos para las
solicitudes existentes. Al modificar una solicitud solo se permite asignar un
estado activo; un estado previamente asignado puede conservarse si se desactiva.
Los campos omitidos en la actualización conservan su valor anterior.
Cada cambio de estado se guarda en `solicitudes_estados` junto con la fecha y el
usuario autenticado, dentro de la misma transacción que la solicitud. Si se
quita el estado, el historial registra un `estado_id` nulo. No se crean
registros históricos para cambios anteriores a esta funcionalidad.
`GET /api/admin/solicitudes-asesoria/:id/estados` devuelve el historial en
orden cronológico y requiere el permiso de consulta o modificación de solicitudes.

Las gestiones de una solicitud se consultan y crean en
`/api/admin/solicitudes-asesoria/:solicitudId/gestiones`, usando los permisos
`solicitudes_gestiones:ver` y `solicitudes_gestiones:adicionar`. El listado
incluye el usuario que registró cada cita vinculada. Las opciones
activas para adicionar se obtienen en
`/api/admin/solicitudes-asesoria/gestiones/opciones`. `fecha` y `created_at`
son asignadas automáticamente por la base de datos al guardar. Las fechas
anteriores se conservan: `fecha_gestion` pasa a ser `fecha` y la anterior
`fecha` pasa a ser `created_at`.
Cada gestión nueva guarda el período actual activo en `periodo_id`; si no
existe, no se permite guardarla. Las gestiones anteriores conservan el período
sin registrar. El período actual se consulta mediante
`/api/admin/solicitudes-asesoria/gestiones/periodo-actual` con permiso de ver
gestiones; la respuesta de creación incluye el período asignado.
El usuario procede del token. Si `agendo_cita` es verdadero, el cuerpo debe
incluir `cita` con prioridad, fechas de inicio y fin, profesional, estado y
observaciones. La cita y la gestión se crean juntas, con el período actual.
`GET /api/admin/solicitudes-asesoria/gestiones/citas/opciones` y
`GET /api/admin/solicitudes-asesoria/gestiones/citas/disponibilidad` requieren
permiso para adicionar gestiones. La disponibilidad recibe `profesional_id`,
`fecha_inicio` y `fecha_fin` e informa cruces sin impedirlos. Incluye solicitud,
estado y horario para citas de solicitudes; para citas de expedientes solo
expone el horario y el estado genérico «Ocupado». En el endpoint equivalente
de expedientes ocurre lo contrario.
`GET /api/admin/solicitudes-asesoria/:solicitudId/gestiones/citas/disponibilidad`
recibe `fecha_inicio` y `fecha_fin` y devuelve los horarios de las citas activas
que se cruzan en `cruces`; requiere permiso para adicionar gestiones. Al crear o actualizar
una cita se rechazan los cruces con otras citas activas de la misma solicitud,
pero se permiten cruces de horario para un profesional entre solicitudes.
Las fechas de cita usan hora local sin zona, `YYYY-MM-DDTHH:mm:ss`.
`GET /api/admin/solicitudes-asesoria/citas/:id` y `GET .../citas/:id/estados`
requieren permiso para ver gestiones. `PUT .../citas/:id` requiere
`solicitudes_asesoria:modificar` y recibe los mismos datos de cita más
`reprogramada`; el horario solo cambia cuando esta es verdadera. La creación y
cada cambio de estado u horario se registran en `solicitudes_citas_estados`.
`GET` y `POST /api/admin/profesional/citas/:id/gestion` requieren el permiso
`solicitudes_citas:gestion` de la página 11, independiente de los permisos de
gestiones de solicitudes. Solo permiten gestionar citas activas asignadas al
profesional activo de la sesión. El POST actualiza la cita y agrega en una
transacción una gestión vinculada en `solicitudes_gestiones`, con el período
actual, `agendo_cita` verdadero y el usuario de la sesión. Para cambiar el
horario exige `reprogramar: true`; las observaciones son de solo lectura.
El historial incluye la gestión original, las demás gestiones vinculadas,
incluidas las desactivadas, y los seguimientos anteriores registrados en
`solicitudes_citas_seguimientos`. Las migraciones conservan el permiso
existente y no asignan permisos a roles.
`DELETE /api/admin/solicitudes-asesoria/:solicitudId/gestiones/:gestionId`
desactiva la gestión y su cita activa, y requiere `solicitudes_gestiones:eliminar`.
Las gestiones anteriores sin cita vinculada se conservan sin cambios.
La migración no asigna permisos a roles.

El catálogo de estados de cita usa `admin/estados-cita`, la página 22 y los
permisos `estados_citas:ver`, `consultar`, `adicionar`, `modificar` y
`exportar`. Los permisos existentes y sus asignaciones se conservan.

Los catálogos de gestiones usan las rutas `admin/tipos-gestion`,
`admin/tipos-contacto` y `admin/resultados-gestion`, y las páginas 19, 20 y 21.
Permiten listar todos o solo los activos, consultar por ID, crear y modificar.
Resultados de gestión incluye `gestion`, booleano con valor predeterminado
verdadero. Los campos booleanos omitidos al modificar conservan su valor.
La migración registra páginas y permisos faltantes sin asignarlos a roles y
falla si los identificadores o rutas corresponden a otras páginas.

La migración crea `solicitudes_asesoria` con relaciones a los catálogos.
El campo opcional `expediente_id` referencia `expedientes.id`; las solicitudes
existentes permanecen sin expediente asignado. El permiso
`solicitudes_asesoria:asignar_expediente` permite buscar por número de
identificación y asignar un expediente desde Solicitudes. Para crear y asignar
uno nuevo también se requieren `expedientes:ver` y `expedientes:adicionar`;
ambas operaciones se realizan en una transacción. Para evitar reemplazos
accidentales, la API exige el `expediente_anterior_id` conocido por el usuario
y rechaza la operación si la asignación cambió. El modal consulta el expediente
asignado al abrirse y muestra la abreviatura del tipo de identificación.
`POST /api/general/solicitudes-asesoria` recibe el formulario público, valida
sus campos condicionales y asigna automáticamente el período actual activo.
La confirmación se envía al correo de quien remite en las remisiones y al correo
del solicitante en los demás casos. Es obligatorio indicar el correo destinatario.
La solicitud se registra antes del envío; la respuesta contiene `id` y
`correo_enviado`, que indica si el servidor SMTP aceptó el mensaje. Si falla,
la solicitud permanece registrada, se informa al usuario y el fallo se registra
sin datos personales. No se realiza un reintento automático.
Las consultas de solicitudes incluyen `poblacion_categoria`, con el valor
`PROGRAMA` o `DEPARTAMENTO` de la población asociada.
La modificación admite `poblacion_id` y el correspondiente `programa_id` o
`departamento_id`; las nuevas selecciones deben estar activas. Los campos son
opcionales para mantener la compatibilidad con los clientes existentes.
Cuando se envían estos campos, el programa o departamento correspondiente es
obligatorio, incluso si la asignación no cambió.
Las rutas autenticadas `GET /api/admin/solicitudes-asesoria`,
`GET /api/admin/solicitudes-asesoria-opciones`,
`GET /api/admin/solicitudes-asesoria/:id` y
`PUT /api/admin/solicitudes-asesoria/:id` usan la página 11 y los permisos
`solicitudes_asesoria:ver`, `solicitudes_asesoria:consultar` y `solicitudes_asesoria:modificar` según
corresponda. La exportación en la aplicación usa `solicitudes_asesoria:exportar`;
los demás roles deben recibir los permisos según corresponda. El historial de auditoría
omite los cuerpos y detalles de error de estas rutas por contener datos sensibles.
El motivo se asigna administrativamente y puede quedar sin definir; las opciones
incluyen motivos inactivos para conservar la visualización histórica.
La fecha de la solicitud se devuelve como hora local almacenada, sin indicador
de zona horaria (`YYYY-MM-DDTHH:mm:ss.SSS`), para conservar la hora de PostgreSQL.
Los períodos activos y el período actual se consultan únicamente mediante
las rutas autenticadas `/api/admin/periodos-activos` y
`/api/admin/periodos-actual`, con el permiso `periodos:ver`.

Los documentos de solicitud se guardan en el volumen Docker
`documentos_solicitudes`, fuera de la imagen. Se debe respaldar ese volumen junto
con la base de datos; no debe publicarse como directorio web. La API usa
`DOCUMENTOS_DIR` para localizarlo. Los archivos tienen nombres UUID, y se
aceptan PDF, JPG/JPEG, PNG, GIF, WEBP, DOC y DOCX de hasta 20 MiB, verificando
su firma. La descripción es opcional. El proxy inverso externo debe admitir al
menos 21 MiB por petición.
Los nuevos archivos se guardan en `DOCUMENTOS_DIR/solicitudes/<id-solicitud>/`;
los archivos guardados anteriormente permanecen en su ubicación original y
siguen siendo accesibles.
Se registra el usuario autenticado que carga cada documento y las fechas de
creación y actualización. Los documentos anteriores no tienen usuario
registrado; su fecha de creación corresponde a `fecha` y su fecha de última
actualización queda sin registrar hasta que se modifiquen.
La migración crea `solicitudes_documentos` al iniciar la API.

Las rutas de documentos están protegidas por los permisos de la página 11:
`solicitudes_documentos:ver`, `solicitudes_documentos:adicionar` y
`solicitudes_documentos:eliminar`. Los demás roles deben recibirlos según corresponda;
el permiso `ver` también es necesario para adicionar o eliminar. Son:

- `GET /api/admin/solicitudes-asesoria/documentos/tipos` (adicionar).
- `GET` y `POST /api/admin/solicitudes-asesoria/:id/documentos` (listar y cargar).
- `GET /api/admin/solicitudes-asesoria/:id/documentos/:documentoId/contenido`.
- `DELETE /api/admin/solicitudes-asesoria/:id/documentos/:documentoId`.

La eliminación es lógica: el registro y archivo permanecen disponibles y la
lista identifica el documento como eliminado. El contenido se entrega solo a
usuarios autorizados; los archivos Word se descargan para abrirlos.

Al crear un usuario o restablecer su contraseña, la API genera y envía por
correo una contraseña temporal de 24 caracteres alfanuméricos, con mayúsculas,
minúsculas y números, compatible con la política de cambio de contraseña.
El nombre de usuario para iniciar sesión no distingue mayúsculas y minúsculas;
la contraseña sí. Si hay usuarios activos que solo difieren en mayúsculas,
no se permite iniciar sesión con ese nombre hasta resolver la ambigüedad.
Al cambiar o recuperar la contraseña se permiten símbolos; se requieren al
menos 8 caracteres, mayúscula, minúscula y número, y como máximo 72 bytes UTF-8.

La recuperación pública usa `POST /api/general/auth/recuperacion` con `correo`
y `POST /api/general/auth/recuperacion/confirmar` con `correo`,
`codigo_seguridad` y `clave_nueva`. Solo se envían códigos a usuarios activos;
la respuesta inicial no revela si existe el correo. El código de seis dígitos se
almacena como hash en `usuarios`, vence a los 15 minutos y solo puede usarse una
vez. Durante su vigencia no se envía otro. Al confirmar se invalidan todas las
sesiones del usuario. Los fallos de correo se registran en el servidor sin
revelarlos en la respuesta pública; el usuario puede volver a solicitar el código.
No se limita el número de intentos, por lo que existe riesgo de fuerza bruta.

Al crear un período no actual, debe existir previamente un período actual;
de lo contrario, la API responde con un error 400. Las fechas de períodos se
envían y reciben con el formato `YYYY-MM-DD`.

La política CORS permite `localhost` por HTTP o HTTPS en cualquier puerto,
además de `http://2.24.87.63`, `https://2.24.87.63`, `http://erp-soft.dev`
y `https://erp-soft.dev` sin puertos adicionales. CORS limita el acceso desde
navegadores; no bloquea clientes que no lo implementan ni reemplaza la
autenticación.

## Requisitos e instalación

Para desarrollo local se necesita Node.js 22 o superior y PostgreSQL accesible.
Para ejecutar los contenedores se necesita Docker Compose.
Desde la raíz del proyecto, instalar las dependencias con:

```bash
npm ci
```

## Servicios en contenedores

El archivo `compose.yaml` inicia la API y PostgreSQL con PostGIS:

```bash
# Construir e iniciar con Docker
docker compose up --build

# Detener y retirar los contenedores y la red
docker compose down
```

Compose toma `API_PORT` y `DB_PORT` del archivo `.env` para publicar los puertos
de la API y PostgreSQL. También toma `NODE_ENV`, `DB_USERNAME`, `DB_PASSWORD`,
`DB_NAME`, `DB_POSTGRES_USER`, `DB_POSTGRES_PASSWORD` y `DB_POSTGRES_DB`.
Dentro de la red de contenedores, la API se conecta a PostgreSQL en
`cul-siap-db:5432` y escucha en el puerto 3000.

La configuración actual expone PostgreSQL y no define un volumen nombrado
para los datos; no es una configuración de producción. Configurar credenciales
seguras y persistencia antes de un despliegue. Hacer una copia de seguridad antes
de retirar o recrear contenedores que tengan información necesaria.

## Compilar y ejecutar localmente

Configurar `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD` y `DB_NAME` en el
entorno o en `.env`. Opcionalmente, `DB_SCHEMA` selecciona un esquema existente
y `PORT` define el puerto de la API; por defecto se usan `public` y `3000`.

```bash
# Desarrollo con recarga
npm run start:dev

# Compilar y ejecutar la versión compilada
npm run build
npm run start
```

`npm run start` ejecuta `dist/main.js`, por lo que requiere una compilación
previa. No existe actualmente un script `start:prod`.

## Migraciones de base de datos

Las migraciones están en `src/infrastructure/db/migrations` y el datasource en
`src/infrastructure/db/postgres.ts`. TypeORM ejecuta las migraciones pendientes
al iniciar la API. La migración actual crea `m_tipos_solicitud` sin registros
iniciales; el usuario de conexión necesita permisos para crear tablas.

El inventario de `src/infrastructure/db/catalogo-permisos.ts` contiene las
páginas y los permisos iniciales, además de los datos no secretos del usuario 1
y del rol 1. La migración crea los registros faltantes y al iniciar la API se
sincronizan las descripciones y estados de los permisos del catálogo. Los IDs de
permisos y de sus relaciones son automáticos; se conservan los existentes.
El usuario 1 recibe el rol 1 y este recibe todos los permisos existentes en la
base. Se mantienen los demás roles y asignaciones, y no se eliminan permisos
ajenos al catálogo. Los permisos retirados del uso deben marcarse inactivos en
el catálogo; cambiar un código crea un permiso nuevo y no mueve sus asignaciones.

Para introducir o modificar permisos en todos los ambientes, actualice el
catálogo y despliegue esa versión de la API en cada ambiente. Cambios realizados
solo en una base no se propagan a las demás y las descripciones y estados del
catálogo se restablecen al reiniciar. Cada inicio vuelve a asignar al rol 1
todos los permisos existentes. Los datos y contraseñas de un usuario o rol 1
ya existente no se sobrescriben. Si sus identidades, o los IDs y rutas de las
páginas, entran en conflicto con el inventario, el inicio falla sin alterarlos.
Al registrar permisos en una página sin configuración previa, su acceso pasa
a requerir los permisos correspondientes; revise las asignaciones de otros roles.

Si todavía no existe el usuario 1, configure `SIAP_ADMIN_INITIAL_PASSWORD`
mediante un secreto del entorno antes de iniciar la API. Debe tener entre 8 y
72 caracteres, máximo 72 bytes UTF-8, mayúscula, minúscula y número. La clave
se guarda como hash y no se incluye en el catálogo. Docker Compose pasa esta
variable a la API; puede retirarse del entorno después de crear el usuario.

El script `src/infrastructure/db/initialization.sql` se ejecuta al inicializar
por primera vez la base de datos del contenedor. Si la base ya existe, sus
cambios no se aplican automáticamente. La migración actual crea la tabla sin
calificar el esquema, por lo que, si se usa uno distinto de `public`, debe
configurarse también el `search_path` de PostgreSQL.

No hay scripts npm configurados para generar, crear, ejecutar o revertir
migraciones manualmente.

## Autenticación JWT

Configurar `JWT_SECRET` y opcionalmente `JWT_EXPIRES_IN` (por defecto `1h`).



