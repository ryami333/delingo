# Deployment

This folder holds the Docker Compose stack of delingo for the homelab host. On the host, it becomes the service folder `delingo/` of the homelab repository.

| Service       | Task                      |
| ------------- | ------------------------- |
| `db`          | Postgres                  |
| `delingo-web` | The app and the sign-in   |
| `db-dump`     | The nightly database dump |

The app applies the missing migrations before its server starts. A failed migration stops the start.

## First setup

1. Make a release. See [Releases](#releases).
2. Copy this folder to `delingo/` in the homelab repository on the host.
3. Make the backup folder. `db-dump` runs as UID 1000: `mkdir -p data/backups && sudo chown 1000:1000 data/backups`.
4. Run `./generate-secrets.sh`.
5. Make an OIDC client in Pocket ID (`https://auth.mitchryan.org`):
   - **Callback URL:** `https://delingo.mitchryan.org/api/auth/callback/pocket-id`
   - **PKCE:** on
   - **Allowed user groups:** only the group that may use delingo. This is the only access control.
6. Write the client ID and secret to `secrets/pocket_id_client_id` and `secrets/pocket_id_client_secret`.
7. Write an OpenRouter API key to `secrets/openrouter_api_key`.
8. Add this rule to `cloudflared/config.yml`, before the catch-all entry:

   ```yaml
   - hostname: delingo.mitchryan.org
     service: http://delingo-web:3000
   ```

9. Restart cloudflared: `cd ../cloudflared && make upgrade`.
10. Run `make up`, then sign in at `https://delingo.mitchryan.org`.

## Releases

`yarn release` pushes a version tag, and the tag publishes the image to GHCR. After each release:

1. Get the digest: `docker buildx imagetools inspect ghcr.io/ryami333/delingo-web:<version>`.
2. Set the tag and the digest of `delingo-web` in `compose.yaml`.
3. Run `make dump`, then `make upgrade`.

## Backups

`db-dump` writes `data/backups/delingo.dump` each night at 02:30 UTC and keeps one dump. Add the folder to Zerobyte for the history:

```yaml
- ../delingo/data/backups:/backup/delingo/backups:ro
```

Zerobyte does not copy `secrets/` or `data/postgres/`. Keep a copy of `secrets/` somewhere else.
