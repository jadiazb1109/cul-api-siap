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



