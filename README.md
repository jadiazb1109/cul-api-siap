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

El módulo CSP utiliza `admin/estados-sesiones-csp` y `admin/sesiones-csp`
con los permisos `estados_sesiones_csp:*`, `sesiones_csp:*` y
`sesiones_csp_sesiones:*`, respectivamente. Las rutas anidadas de la vista
general exigen también `sesiones_csp:ver`. La variante
`admin/profesional/sesiones-csp` limita los registros al profesional activo
asignado; la búsqueda de expedientes para crear un CSP es global. Al crear un
registro se vincula el expediente y se registra su estado inicial; cada cambio
de estado agrega una entrada al historial. Las bajas son lógicas.
Los cuerpos y términos de búsqueda de CSP no se almacenan en la auditoría.
Al guardar datos de texto, incluidos correos, se convierten a mayúsculas.
Observaciones y gestión conservan su formato, al igual que campos técnicos como
contraseñas, enlaces, plantillas, archivos y valores de pruebas psicológicas.
Los registros existentes se conservan sin cambios hasta que se editen.

Los documentos de cada CSP se gestionan en `/:id/documentos` con los permisos
`sesiones_csp_documentos:ver`, `:adicionar` y `:eliminar`. Se reutilizan los
tipos y formatos de documentos existentes, con un límite de 20 MB. La carga y
la eliminación requieren un CSP activo; la vista profesional solo accede a los
documentos de sus CSP asignados. Los permisos se asignan inicialmente al rol
administrador y los demás roles deben configurarse según corresponda.

Las páginas del submenú Profesional están disponibles sin permisos de vista;
sus listados requieren un profesional activo y se limitan a sus registros. Las
acciones siguen sujetas a sus permisos correspondientes.

En administración de usuarios, `GET /api/admin/usuarios-cargos` lista cargos
activos con permiso `usuarios:ver`. Al crear o modificar un usuario se puede
enviar `cargo_id` para crear o reactivar su profesional; `null` lo desactiva
sin eliminarlo y omitir el campo conserva su estado. Estas acciones usan los
permisos de usuarios y solo aceptan cargos activos.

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

Notificaciones usa la página 27 y los permisos `notificaciones:ver`,
`:asignar`, `:consultar`, `:modificar` y `:exportar`; cada acción requiere además `:ver`.
Una migración agrega las notificaciones iniciales de solicitud por remisión,
solicitud voluntaria, test pendiente, creación de usuario y restablecimiento
de contraseña, con las plantillas HTML originales.
`GET /api/admin/notificaciones` lista, `GET /:id` consulta,
`GET /:id/configuracion` obtiene la plantilla y estado para modificar, y
`PUT /:id` guarda `{ "plantilla": "...", "activo": true }`.
`GET /:id/correos` carga los destinatarios para asignación. `PUT /:id/correos`
recibe `{ "correos": ["persona@ejemplo.com"] }` y reemplaza la lista en una
transacción; un arreglo vacío elimina todas las asignaciones. Los correos se
validan y se guardan en mayúsculas sin duplicados y se envían como copias
visibles (CC); todos los destinatarios pueden ver esas direcciones.
Al enviar por SMTP, las direcciones de remitente, destinatarios y copias se
convierten a minúsculas sin modificar las direcciones almacenadas.
Las plantillas de solicitud admiten `{{id}}`, `{{tipo_solicitud}}`,
`{{poblacion}}`, `{{programa}}`, `{{departamento}}`, `{{nombre_completo}}`,
`{{tipo_identificacion}}`, `{{numero_identificacion}}`, `{{correo}}`,
`{{telefono}}` y `{{observaciones}}`. La remisión también admite
`{{tipo_remision}}`, `{{tipo_remision_id}}`, `{{remitente_nombre}}`,
`{{remitente_cargo}}`, `{{remitente_correo}}` y `{{remitente_telefono}}`.
Los campos no informados se sustituyen por texto vacío. Las respuestas de
pruebas psicológicas no están disponibles como variables. La migración
reemplaza `{{nombre}}` por el nombre completo o del remitente, según el tipo.
Si una plantilla personalizada usa otras variables retiradas, deben eliminarse
antes de aplicar la migración.
La lista completa se obtiene en `GET /:id/configuracion` y se muestra en el editor.
La plantilla del test admite `{{solicitante}}`, `{{prueba}}` y `{{enlace}}`,
que es obligatorio. Los valores se escapan para HTML. Las copias del test
reciben el enlace personal completo y pueden usarlo.
Una notificación inactiva omite el correo de confirmación de solicitud; en el
test pendiente impide crearlo porque no podría entregarse el enlace.
Las invitaciones nuevas registran el correo principal al que se enviaron y lo
incluyen en la lista de test; las invitaciones anteriores y los test realizados
sin invitación muestran el correo como no registrado.
Las plantillas de usuario admiten `{{nombre}}`, `{{usuario}}`, `{{clave}}` y
`{{enlace}}`. La creación requiere `{{usuario}}` y `{{clave}}`, y el
restablecimiento requiere `{{clave}}`. Las copias reciben la contraseña
temporal completa y pueden ingresar a la cuenta: asígnelas con precaución.
Si la notificación de creación está inactiva no se crea el usuario; si la de
restablecimiento está inactiva se conserva la contraseña anterior. Si falla el
SMTP durante la creación, el usuario se conserva y se informa el fallo; en el
restablecimiento se revierte el cambio.
Si SMTP acepta el destinatario principal pero rechaza alguna copia, el envío
principal se conserva y el rechazo se registra en el log. Para las notificaciones
configuradas, el log indica cuántas copias aceptó SMTP sin mostrar direcciones;
la aceptación no garantiza la entrega en el buzón. Los permisos se
asignan inicialmente al rol Administrador.

Al crear o actualizar solicitudes se recortan y convierten a mayúsculas el
nombre, número de identificación, correo y teléfono del solicitante. En las
remisiones se aplica lo mismo a los datos del remitente; al actualizar se
normalizan sus valores existentes, aunque no sean editables. No se modifican
solicitudes históricas que no se actualicen.

Las migraciones de pruebas psicológicas crean las tablas
`m_psi_tipos_pregunta`, `psi_pruebas`, `psi_pruebas_preguntas` y
`psi_pruebas_preguntas_respuestas`, con las relaciones entre ellas.
Los campos `activo` usan `BOOLEAN`; solo el de tipos de pregunta tiene
valor predeterminado `TRUE`. Los datos iniciales incluyen los tipos de pregunta
y los test DASS-21, SAD PERSONS, PLUTCHIK y Columbia con sus preguntas,
opciones, escalas, relaciones y rangos configurados. Las migraciones conservan
los registros idénticos y se detienen ante identificadores con datos diferentes;
no sobrescriben configuraciones existentes.

Expedientes usa la página 12 y el prefijo `expedientes`, con permisos
`ver`, `adicionar`, `modificar`, `consultar` y `exportar`. Las acciones de
citas, documentos y gestiones usan respectivamente los prefijos
`expedientes_citas`, `expedientes_documentos` y `expedientes_gestiones`.
El inventario asigna los permisos al rol 1. La migración crea las tablas de
expedientes, estados, citas, historial de citas, documentos y gestiones sin
datos iniciales. Antes de registrar expedientes debe existir al menos un
estado de expediente activo, además de los demás catálogos obligatorios.
El listado incluye `profesional_nombre` con el nombre del profesional y conserva
`profesional` con el cargo y el nombre. También incluye `usuario_id` y `usuario`
del usuario que creó el expediente.
`GET /api/admin/profesional/expedientes` requiere `expedientes:ver` y un
profesional activo asociado al usuario; devuelve únicamente sus expedientes
asignados. Las acciones conservan sus permisos y rutas administrativas habituales.
Los datos opcionales del acudiente incluyen nombre, teléfono y parentesco.
El campo opcional `info_eps` contiene el identificador de la tabla `eps`.
Las EPS inactivas ya asignadas pueden conservarse al modificar un expediente.
Parentescos usa la página 29 y los permisos `parentescos:ver`, `:adicionar`,
`:modificar`, `:consultar` y `:exportar`; el catálogo se crea sin registros.
Un parentesco inactivo previamente asignado se conserva al editar el expediente.
Cada tipo y número de identificación identifica un único expediente; el usuario
y la fecha se registran automáticamente. Los cambios de estado quedan en el
historial. Las citas de expedientes aparecen también en la agenda del
profesional asignado; sus acciones requieren los permisos correspondientes.
Los cuerpos y errores de las rutas de expedientes y citas de agenda no se
almacenan en la auditoría.
Tampoco se almacenan los cuerpos, respuestas ni parámetros de búsqueda de
las rutas de remisiones externas.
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

Motivos usa la página 17 y conserva la ruta `admin/motivos-solicitud`, con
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
Al crear una cita o cambiar su horario se envía la notificación configurable
`cita` a la persona y al profesional asignado, con las copias configuradas.
La plantilla admite `{{evento}}`, `{{solicitante}}`, `{{fecha_inicio}}`,
`{{fecha_fin}}`, `{{fecha_cita}}`, `{{hora_inicio}}`, `{{hora_fin}}` y
`{{profesional}}` (nombre sin cargo). `fecha_cita` muestra una fecha cuando
ambos horarios son del mismo día y un rango cuando son de días distintos.
Se conservan las variables anteriores de fecha y hora combinadas para plantillas
personalizadas; si su fila de horario fue modificada, debe actualizarse
manualmente con las nuevas variables. El envío ocurre después de guardar y no
revierte la operación si falla. La plantilla activa debe conservar el evento,
las fechas de inicio y fin y el profesional.
La respuesta incluye `correo_cita`: `enviado`,
`desactivado`, `error` (también si falta alguno de los correos) o `null` cuando
no corresponde enviar. Las rutas de actualización y gestión de citas responden
HTTP 200 con este resultado en lugar de HTTP 204.
`GET /api/admin/solicitudes-asesoria/citas/:id` y `GET .../citas/:id/estados`
requieren permiso para ver gestiones. `PUT .../citas/:id` requiere
`solicitudes_asesoria:modificar` y recibe los mismos datos de cita más
`reprogramada`; el horario solo cambia cuando esta es verdadera. La creación y
cada cambio de estado u horario se registran en `citas_estados`.
`GET` y `POST /api/admin/profesional/citas/:id/gestion` requieren el permiso
`solicitudes_citas:gestion` de la página 11, independiente de los permisos de
gestiones de solicitudes. Solo permiten gestionar citas activas asignadas al
profesional activo de la sesión. El POST actualiza la cita y agrega en una
transacción una gestión vinculada en `solicitudes_gestiones`, con el período
actual, `agendo_cita` verdadero y el usuario de la sesión. Para cambiar el
horario exige `reprogramar: true`; las observaciones son de solo lectura.
El historial incluye la gestión original, las demás gestiones vinculadas,
incluidas las desactivadas. Los seguimientos se guardan como gestiones; una
migración elimina `solicitudes_citas_seguimientos` y sus registros.
Las migraciones conservan el permiso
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

La tabla `solicitudes_asesorias` conserva las relaciones a los catálogos.
Las respuestas de pruebas se almacenan en `psi_respuestas_pruebas` y
`psi_respuestas_pruebas_preguntas`, y se relacionan con solicitudes mediante
`solicitudes_psi_respuestas_pruebas`. El detalle conserva el valor histórico
de la opción. Para solicitudes públicas se usa el período actual activo y
`usuario_id` es nulo. La migración agrupa las respuestas anteriores por
solicitud, prueba y período, usa la fecha de la solicitud como fecha histórica,
verifica los datos y elimina `solicitudes_psi_pruebas`. Si encuentra preguntas
repetidas o relaciones inconsistentes, falla sin eliminar los datos. Esta
migración no se revierte automáticamente para evitar pérdida de información.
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
Las solicitudes voluntarias requieren contestar la prueba activa con ID 1,
disponible en `GET /api/general/solicitudes-asesoria/test/:id`, que consulta
la base de datos en cada petición. El formulario
presenta cinco preguntas por sección y conserva las respuestas y la sección
actual al revisar la solicitud, hasta que se cambie el tipo. El envío incluye `prueba_respuestas`
con `pregunta_id` y `valor`; la API valida todas las opciones y guarda la
solicitud y sus respuestas en una transacción. Las solicitudes por remisión
no incluyen la prueba.
En Solicitudes, el detalle y la pestaña Test de consulta listan las aplicaciones
activas con período y fecha, de la más reciente a la más antigua. La cuadrícula
del botón Test en ambas páginas incluye también test y vínculos inactivos, y muestra el usuario de inicio de sesión (o «Sin registrar»),
período, fecha, activo y estado: REALIZADA si hay respuestas guardadas, PENDIENTE si no.
Permite buscar y seleccionar un test, activo o inactivo, para consultar sus respuestas y,
cuando existen, sus resultados mediante «Consultar resultados». Solo se pueden desactivar
test cuya aplicación y definición estén activas. Adicionar permite elegir
un test activo y realizarlo con todas sus preguntas; el guardado requiere confirmar
las respuestas y registra el usuario autenticado y el único período actual activo.
Solo puede existir una aplicación activa del mismo test por solicitud. «Enviar
por correo» permite editar el destinatario y crea una aplicación pendiente al
aceptarse el mensaje por SMTP. El enlace personal vence en 24 horas y solo puede
usarse una vez; el registro pasa a REALIZADA al guardar todas las respuestas.
Si el envío falla, la transacción se revierte. El enlace deja de funcionar al
desactivar el test o la solicitud. Para volver a enviar un test vencido, primero
se debe eliminar la aplicación pendiente y crear otra.
Eliminar desactiva la aplicación en `psi_respuestas_pruebas.activo`. Sus
vínculos y respuestas históricas se conservan, pero la aplicación aparece
inactiva en todas las solicitudes vinculadas. La migración traslada el estado
desde los vínculos y elimina `solicitudes_psi_respuestas_pruebas.activo`; se
detiene si una aplicación no tiene vínculos o estos tienen estados distintos.
Cada invitación queda asociada a su vínculo original.
La pestaña Test de consulta solo muestra resultados a quienes tienen permiso.
Las escalas, preguntas y rangos se
leen de las tablas `psi_pruebas_escalas`, `psi_pruebas_escalas_preguntas` y
`psi_pruebas_escalas_rangos`; las migraciones incluyen la configuración inicial
de los cuatro test. El puntaje suma los valores históricos guardados. El máximo de cada
escala debe coincidir con la suma del mayor valor de las opciones activas de cada
pregunta; se admiten máximos diferentes por pregunta. El cálculo rechaza respuestas
incompletas o configuración inconsistente. Las escalas, opciones y rangos se
consultan en su estado actual, no se conserva una versión histórica de su
configuración. Si un valor histórico supera el máximo actual de su pregunta, el
resultado se rechaza. Otros test sin escalas configuradas no presentan puntajes.
Los resultados son orientativos, no diagnósticos; su
consulta requiere autenticación y el permiso específico. Las reglas estructuradas
y el texto de interpretación deben mantenerse sincronizados al modificarlos.
Los permisos de la página 11 son `solicitudes_test:ver`, `:consultar`,
`:consultar_resultados`, `:adicionar` y `:eliminar`; cada acción requiere además
`:ver`. El inventario los asigna inicialmente solo al rol Administrador.
Para el prefijo `/api/admin/solicitudes-asesoria/:id/test` o
`/api/admin/profesional/solicitudes/:id/test`, `GET` lista aplicaciones,
`GET /opciones` lista test activos e indica los ya aplicados, `GET /opciones/:pruebaId`
obtiene sus preguntas, `POST` guarda `{ prueba_id, respuestas: [{ pregunta_id, valor }] }`
y `POST /enviar-correo` recibe `{ prueba_id, correo }` para crear una invitación.
`GET /:respuestaId` consulta resultados, `GET /:respuestaId/respuestas` consulta
las respuestas y `DELETE /:respuestaId` desactiva el test. Las rutas del
profesional exigen además un profesional activo y una solicitud activa asignada.
El destinatario consulta y responde mediante los endpoints públicos
`POST /api/general/solicitudes-asesoria/test-invitacion/consultar` y
`POST /api/general/solicitudes-asesoria/test-invitacion/responder`, enviando el
token en el cuerpo. Solo se almacena el hash del token y las respuestas se guardan
en la aplicación existente. La URL usa un fragmento para no enviar el token en
la solicitud de la página ni registrarlo en el servidor web.

Los test de expedientes son independientes de los de solicitudes y se vinculan
mediante `expedientes_psi_respuestas_pruebas`; no se copian test existentes.
Los permisos de la página 12 son `expedientes_test:ver`, `:consultar`,
`:consultar_resultados`, `:adicionar` y `:eliminar`. Los endpoints
`/api/admin/expedientes/:id/test` y
`/api/admin/profesional/expedientes/:id/test` ofrecen las mismas acciones.
La segunda ruta exige un profesional activo asignado al expediente.
Las invitaciones utilizan el mismo flujo público, conservando su origen.

Configure `SIAP_APP_URL` con el origen público de la aplicación para cada
despliegue, por ejemplo `http://localhost:8081` en local,
`https://cul-app-siap-dev.erp-soft.dev` en desarrollo y
`https://cul-app-siap.erp-soft.dev` en producción. La URL debe contener solo
protocolo y host, sin ruta. Si no está definida se usan los orígenes
predefinidos según `NODE_ENV`. El origen de la solicitud debe coincidir con el configurado y SMTP
debe estar disponible; no se confía en el encabezado Host. Los nuevos enlaces
usan `/siap/test-pendiente` sin extensión y los enlaces anteriores siguen siendo
válidos. El fragmento del enlace no debe compartirse.

Los textos editables de los catálogos de Administración y de usuarios y roles
se guardan en mayúsculas, incluidos los correos de usuario. La migración
`1798000000000` convierte los datos existentes y se detiene si encuentra
duplicados incompatibles; no puede recuperar la capitalización original.
Las contraseñas, gestiones y observaciones conservan su formato. La recuperación
de contraseña busca el correo sin distinguir mayúsculas de minúsculas.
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

Los documentos de solicitud y expediente se guardan en el volumen Docker
`documentos_solicitudes`, fuera de la imagen. Se debe respaldar ese volumen junto
con la base de datos; no debe publicarse como directorio web. La API usa
`DOCUMENTOS_DIR` para localizarlo. Los archivos tienen nombres UUID, y se
aceptan PDF, JPG/JPEG, PNG, GIF, WEBP, DOC y DOCX de hasta 20 MiB, verificando
su firma. La descripción es opcional. El proxy inverso externo debe admitir al
menos 21 MiB por petición.
Los archivos se guardan directamente en la raíz de `DOCUMENTOS_DIR`.
`documentos.ruta` guarda la ruta relativa al directorio, incluido el nombre
generado; admite subcarpetas para futuras páginas. Las cargas actuales de
solicitudes y expedientes siguen guardándose en la raíz.
La migración copia los archivos anteriores a esa raíz sin borrar los originales;
si falta un archivo o la ruta es inválida, se detiene. Ante una colisión de
nombre genera otro UUID sin sobrescribir archivos. Una migración fallida puede
dejar copias adicionales en la raíz, que no afectan los originales.
Se registra el usuario autenticado que carga cada documento y las fechas de
creación y actualización. Se conservan los datos históricos existentes,
incluidos los usuarios o fechas de actualización que no estaban registrados.
La tabla `documentos` conserva los metadatos y el estado. Las tablas
`solicitudes_documentos` y `expedientes_documentos` contienen los vínculos y
mantienen sus identificadores anteriores. Si un documento está vinculado a
varios registros, desactivarlo afecta todos sus vínculos. La migración se
ejecuta al iniciar la API y no se revierte automáticamente: respalde la base
de datos y el volumen antes del despliegue y actualice todas las instancias de
la API de forma coordinada.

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
Ambos correos incluyen el enlace `/siap/login` construido con `SIAP_APP_URL`.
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

Las gestiones, citas y sus historiales se almacenan en `gestiones`, `citas` y
`citas_estados`. Las tablas intermedias de solicitudes y expedientes conservan
los vínculos de cada origen; las gestiones no se comparten automáticamente al
vincular una solicitud con un expediente. La cita de una gestión se guarda en
`gestiones.cita_id`; en cada origen se muestra solo si la cita está vinculada
a ese mismo origen mediante `citas.gestion_id`. La gestión que origina una
cita debe pertenecer a una sola solicitud o a un solo expediente. La migración
conserva los registros y actualiza sus vínculos con los nuevos identificadores.
Antes de aplicarla, respalde la base de datos. Una gestión compartida se
desactiva para todos sus vínculos.

La migración de remisiones externas renombra `m_motivos_solicitud` a
`m_motivos`, preservando las referencias de solicitudes, y crea las tablas de
EPS, remisiones, vínculos con expedientes y registro de notificaciones.
Una migración posterior renombra `remisiones_ext_eps` a `eps` y convierte
`expedientes.info_eps` en una referencia a ese catálogo. Los valores históricos
de texto se asocian por nombre, sin distinguir mayúsculas ni espacios extremos;
si alguno no tiene una coincidencia única, la migración se detiene sin cambios
para que se corrija el catálogo o el valor antes de reintentar.
La página EPS (`admin/eps`, ID 30) tiene los permisos `eps:ver`,
`eps:adicionar`, `eps:consultar`, `eps:modificar` y `eps:exportar`. Una
migración traslada los permisos anteriores `remisiones_ext_eps:*` y conserva
sus asignaciones a roles. Los permisos `remisiones_externas:*` permanecen en la
página de remisiones externas (ID 28). El rol administrador inicial recibe
los permisos de ambas páginas. La migración de su notificación registra la
página de remisiones si falta y se detiene ante un conflicto de ID o ruta.
La migración 1826000000000 renombra las tablas y columnas de remisiones a
`remisiones_externas`, actualiza la ruta y los códigos de permisos conservando
sus identificadores y asignaciones, y se detiene si encuentra conflictos.
Las rutas y códigos anteriores `remisiones-ext` y `remisiones_ext` dejan de
estar disponibles; actualice los enlaces e integraciones y despliegue la app
y la API conjuntamente. Antes de migrar, respalde la base de datos.
`remisiones_externas:eliminar` permite desactivar una remisión mediante
`DELETE /api/admin/remisiones-externas/:id`; el registro se conserva con `activo`
en falso. La creación y modificación no aceptan el campo `activo`.
Las remisiones inactivas pueden consultarse, pero no modificarse, notificarse
ni eliminarse nuevamente.
Los documentos de cada remisión se vinculan por `remisiones_externas_documentos`
y utilizan el almacenamiento y tipos de documento existentes. Las rutas
`GET /api/admin/remisiones-externas/documentos/tipos`, `GET` y `POST
/api/admin/remisiones-externas/:remisionId/documentos`, `GET
/api/admin/remisiones-externas/:remisionId/documentos/:id/contenido` y `DELETE
/api/admin/remisiones-externas/:remisionId/documentos/:id` requieren los permisos
`remisiones_externas_documentos:adicionar`, `:ver` o `:eliminar` según la acción;
adicionar y eliminar también requieren `:ver`. Los archivos admitidos y el
límite de 20 MB son los mismos que en solicitudes y expedientes. La eliminación
es lógica y conserva el archivo. No se pueden agregar ni eliminar documentos de
una remisión inactiva.
Todos los campos de la remisión son obligatorios al crearla o modificarla;
los registros históricos incompletos deben completarse antes de guardar cambios.
Los campos `eps_contacto`, `eps_telefono` y `eps_correo` conservan los datos
de contacto de la EPS separados de los datos del solicitante. `usuario_id`
identifica al usuario autenticado que creó la remisión. En las remisiones
anteriores el usuario permanece sin asignar y los datos de EPS se completan
al modificarlas.
Las rutas equivalentes bajo `/api/admin/profesional/remisiones-externas` requieren
un profesional activo y los mismos permisos de remisiones y documentos.
El listado y las operaciones por remisión se limitan a las creadas por el
usuario autenticado, incluidas las inactivas; las históricas sin usuario no
aparecen. La búsqueda al adicionar incluye todos los expedientes. Las rutas
administrativas generales mantienen su alcance sin filtro por creador.
`GET /api/admin/expedientes/:id/remisiones` lista solo las remisiones activas
del expediente. Requiere `expedientes:consultar` y `remisiones_externas:ver`; las
notificaciones de una remisión se consultan mediante su ruta habitual.
Al crear una remisión desde un expediente se puede conservar la EPS inactiva
previamente asignada a ese expediente.
El parentesco del acudiente se guarda en `acudiente_parentesco_id` y referencia
`m_parentescos`. Se puede conservar un parentesco inactivo ya asignado a la
remisión o al expediente seleccionado. La migración convierte los textos
históricos con una coincidencia única, sin distinguir mayúsculas ni espacios
exteriores; si hay valores sin coincidencia única, se detiene sin descartar datos.
En la plantilla de correo, `acudiente_parentesco` sigue siendo la descripción
y `acudiente_parentesco_id` contiene el identificador.
La búsqueda de expedientes para remisiones incluye el estado y la abreviatura
del tipo de identificación, además de los datos personales.
El listado y el detalle de remisiones también incluyen esos datos actuales del
expediente con el prefijo `expediente_`, separados de los datos de la remisión.
`GET /api/admin/remisiones-externas/:id/notificaciones` devuelve fecha, correo y
usuario de las notificaciones registradas y requiere `remisiones_externas:ver`.
`POST /api/admin/remisiones-externas/:id/notificaciones` requiere
`remisiones_externas:notificar` y recibe `{ "correo": "destinatario@ejemplo.com" }`.
Envía la plantilla configurable `remision_externa` a ese correo y a las copias
configuradas, y registra el usuario autenticado; no permite remisiones eliminadas
ni una plantilla inactiva. La plantilla inicial incluye todos los campos de la
remisión; sus variables disponibles aparecen en el editor de notificaciones.
Las copias reciben los mismos datos sensibles que la EPS y son visibles entre
destinatarios. Los registros históricos no tienen usuario asociado.
La aceptación SMTP no garantiza entrega. Si se pierde la respuesta o falla el
registro después de aceptar el correo, verifique con el destinatario antes de
reintentar: el envío y el historial no pueden confirmarse atómicamente.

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



