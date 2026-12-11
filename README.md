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

`GET /api/general/auth/permisos` devuelve los permisos activos sin duplicados de
los roles activos del usuario autenticado y las páginas que tienen permisos
configurados. Las operaciones administrativas comprueban su permiso en cada
solicitud; si una página no tiene ningún permiso configurado, permanece abierta
para los usuarios autenticados. Las páginas con permisos configurados requieren
`:ver` y el código de la acción, incluso si ese código aún no se ha creado o está inactivo.
La aplicación aplica los cambios de permisos a su interfaz al recargar la página.
La exportación se realiza en el navegador: ocultar el botón no impide copiar los
datos que el usuario ya puede consultar.

Al crear un usuario o restablecer su contraseña, la API genera y envía por
correo una contraseña temporal de 24 caracteres alfanuméricos, con mayúsculas,
minúsculas y números, compatible con la política de cambio de contraseña.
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

El script `src/infrastructure/db/initialization.sql` se ejecuta al inicializar
por primera vez la base de datos del contenedor. Si la base ya existe, sus
cambios no se aplican automáticamente. La migración actual crea la tabla sin
calificar el esquema, por lo que, si se usa uno distinto de `public`, debe
configurarse también el `search_path` de PostgreSQL.

No hay scripts npm configurados para generar, crear, ejecutar o revertir
migraciones manualmente.

## Autenticación JWT

Configurar `JWT_SECRET` y opcionalmente `JWT_EXPIRES_IN` (por defecto `1h`).



