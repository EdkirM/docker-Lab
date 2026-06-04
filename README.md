# Docker Notes Lab

Un proyecto pequeno para aprender Docker con una app real:

- `web`: frontend con Vite servido por Nginx.
- `api`: backend Node.js/Express.
- `db`: PostgreSQL con volumen persistente.

## Requisitos

- Docker
- Docker Compose

## Arrancar

```bash
docker compose up --build
```

Abre:

- Web: http://localhost:8080
- API healthcheck: http://localhost:3000/health

## Comandos utiles

Ver contenedores:

```bash
docker compose ps
```

Ver logs:

```bash
docker compose logs
docker compose logs api
docker compose logs db
```

Entrar a la base de datos:

```bash
docker compose exec db psql -U notes_user -d notes_lab
```

Dentro de `psql`:

```sql
select * from notes;
```

Apagar sin borrar datos:

```bash
docker compose down
```

Apagar y borrar los datos persistentes:

```bash
docker compose down -v
```

Reconstruir imagenes:

```bash
docker compose build --no-cache
```

## Que conceptos practicas

- Imagenes: `Dockerfile` en `frontend` y `backend`.
- Contenedores: `web`, `api`, `db`.
- Puertos: `8080:80`, `3000:3000`, `5432:5432`.
- Redes: la API se conecta a Postgres usando el hostname `db`.
- Volumenes: `notes-data` conserva la base de datos.
- Variables: `.env` alimenta `compose.yml`.
- Healthchecks: Compose espera a que DB/API esten listas.

## Experimentos recomendados

1. Crea notas, ejecuta `docker compose down`, vuelve a subir y confirma que siguen ahi.
2. Ejecuta `docker compose down -v` y confirma que la base queda limpia.
3. Cambia `WEB_PORT=8081` en `.env` y vuelve a levantar.
4. Mira los logs de un solo servicio con `docker compose logs api`.
5. Rompe temporalmente la password de Postgres y observa como falla la API.
