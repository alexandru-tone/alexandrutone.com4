# alexandrutone.com (v4)

Personal website of Alexandru Tone. A rewrite of the Symfony site (`alexandrutone.com3`).

**Stack:** Django 5.2 LTS, React 19 + TypeScript (Vite), MySQL 8.4, Gunicorn, WhiteNoise, Caddy.
Docker is used locally only; the server runs everything directly, to fit in 512 MB.

## Layout

| Path | Contents |
|------|----------|
| `backend/` | Django: `tutorials` (model, JSON API, admin), `accounts` (email login), `site_pages` (serves React with per-page meta tags) |
| `frontend/` | React app: Home, Contact, Tutorials |
| `data/` | Local seed tutorials (155 rows). Not in Git: keep your own copy |
| `deploy/`, `DEPLOY.md` | Server scripts, and how to connect, deploy, renew HTTPS and restore |

## Run locally

```bash
cp .env.example .env            # set the secret key and passwords
docker compose up -d --build    # http://localhost:8004
```

Load the seed tutorials, if you have the `data/` files (once, into an empty table):

```bash
cat data/*.sql | docker compose exec -T db sh -c 'mysql --default-character-set=utf8mb4 -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"'
```

Create the admin user, then log in at `/admin/`:

```bash
docker compose exec web python manage.py createsuperuser
```

## Develop with auto-reload

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d   # http://localhost:5173
```

## Test

```bash
docker compose run --rm -e DB_USER=root -e DB_PASSWORD="$(grep ^DB_ROOT_PASSWORD= .env | cut -d= -f2-)" \
  web python manage.py test --noinput
(cd frontend && npm ci && npm run build)   # includes the type check
```

## Behaviour changes from v3

- Search looks in titles as well as text, and says "No tutorials match" (v3 showed the first three).
- Tags and search are kept in the URL, so a filtered view can be shared.
- Tutorial text is shown as plain text, never as HTML.
- Admin is Django admin; `/login` redirects to it.
- Removed: AngularJS, jQuery and the Universal Analytics tag (Google stopped processing it in 2023).
