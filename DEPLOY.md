# IFSTT Production Deployment

## Production topology

`https://ifstt.koba42.com` is served from the Lenovo host:

```text
Cloudflare → Coolify Traefik → ifstt-static (nginx) → repository docs/
```

GitHub remains the source of truth, but GitHub Pages is not the production origin.

## Build and deploy

From the repository root:

```bash
./deploy-gh-pages.sh
docker compose -f deploy/docker-compose.yml up -d --force-recreate
```

The build script:

1. builds the Angular/Ionic client in production mode;
2. writes the static bundle to `docs/`;
3. copies `docs/index.html` to `docs/404.html` for compatibility with static fallback hosts.

The nginx configuration in `deploy/ifstt-nginx.conf` serves `index.html` for unknown paths so Angular routes continue to work after a browser refresh.

## Verification

```bash
# Container and nginx configuration
docker compose -f deploy/docker-compose.yml ps
docker exec ifstt-static nginx -t

# Root and direct SPA route must both return 200
curl -I https://ifstt.koba42.com/
curl -I https://ifstt.koba42.com/split-builder
```

Browser checks:

- open `https://ifstt.koba42.com/split-builder` directly;
- refresh the page and confirm the app remains loaded;
- open an edit modal and confirm its panel is opaque;
- confirm the browser console has no JavaScript errors.

## Build configuration

- Angular output: root `docs/` directory
- Base href: `/`
- Custom-domain metadata: `client/src/CNAME` → `docs/CNAME`
- SPA fallback: nginx `try_files $uri $uri/ /index.html`
- Production container: `ifstt-static`
- Docker network: external `coolify`

## Repository release

Commit source and generated `docs/` artifacts together. Keep unrelated local files, including a root-level untracked `package-lock.json`, out of IFSTT release commits.
