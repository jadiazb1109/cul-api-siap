\getenv app_db DB_NAME
\getenv app_user DB_USERNAME
\getenv app_password DB_PASSWORD

CREATE USER :"app_user" WITH ENCRYPTED PASSWORD :'app_password';
CREATE DATABASE :"app_db" OWNER :"app_user";

\connect :app_db

CREATE EXTENSION IF NOT EXISTS postgis;
GRANT USAGE, CREATE ON SCHEMA public TO :"app_user";