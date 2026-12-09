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
Para ejecutar los contenedores se necesita Docker Compose o Podman Compose.
Desde la raíz del proyecto, instalar las dependencias con:

```bash
npm ci
```

## Servicios en contenedores

El archivo `compose.yaml` inicia la API y PostgreSQL con PostGIS:

```bash
# Construir e iniciar con Podman
podman compose up --build

# Detener y retirar los contenedores y la red
podman compose down
```

También se pueden usar los comandos equivalentes `docker compose up --build` y
`docker compose down`. La API está disponible en `http://localhost:3000` y
PostgreSQL se publica en el puerto 5432.

Compose configura las variables de conexión del contenedor de la API
directamente; estas prevalecen sobre los valores del archivo `.env`. El puerto
publicado de la API también está fijado en Compose. El archivo actual contiene
credenciales de desarrollo, expone PostgreSQL y no define un volumen nombrado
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

## Pruebas y Pub/Sub

Actualmente no hay scripts npm de pruebas ni servicios o configuración de
Pub/Sub en este proyecto.

## API pública

| Método | Ruta | Resultado |
| --- | --- | --- |
| GET | `/general/tipos-solicitud-activos` | Lista únicamente los tipos activos, ordenados por ID |

## Administración de tipos de solicitud

El controlador principal está destinado a requerir autenticación, pero esta
todavía no está implementada: cualquier cliente que alcance la API puede usar
las siguientes rutas. No exponerlas en producción sin controles de acceso.

| Método | Ruta | Resultado |
| --- | --- | --- |
| GET | `/tipos-solicitud` | Lista ordenada por ID |
| GET | `/tipos-solicitud-activos` | Lista únicamente los tipos activos, ordenados por ID |
| GET | `/tipos-solicitud/:id` | Un registro |
| POST | `/tipos-solicitud` | Crea un registro; 201 |
| PUT | `/tipos-solicitud/:id` | Actualiza la descripción y, opcionalmente, el estado |
| DELETE | `/tipos-solicitud/:id` | Elimina el registro; 204 |

Para POST y PUT enviar JSON, por ejemplo `{"descripcion":"OTRA","activo":true}`.
El ID es autoincremental; la descripción es obligatoria, única y admite hasta
200 caracteres. Se eliminan espacios al principio y al final; la comparación
distingue mayúsculas de minúsculas. `activo` es opcional: al crear es `true` por
defecto y al actualizar se conserva si se omite. `created_at` y `updated_at` se
asignan automáticamente.
Se responde con 400 para datos inválidos, 404 para un ID inexistente y 409 para
una descripción duplicada.

