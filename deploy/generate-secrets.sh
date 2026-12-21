#!/bin/sh
# Writes the Docker secrets of the stack, one file each in secrets/. Run it
# once on the host, before the first `make up`.
#
# It makes a random Postgres password and a random better-auth secret. Fill
# the other files by hand. It does not overwrite a file.
set -eu

cd "$(dirname "$0")"
GENERATED="postgres_password better_auth_secret"
MANUAL="pocket_id_client_id pocket_id_client_secret openrouter_api_key"
for NAME in $GENERATED $MANUAL; do
	if [ -e "secrets/$NAME" ]; then
		echo "secrets/$NAME exists. Move secrets/ away first." >&2
		exit 1
	fi
done

# Only the owner can open the folder. The files are readable by all, because
# the containers read them as other users.
mkdir -p secrets
chmod 700 secrets
umask 022

for NAME in $GENERATED; do
	openssl rand -hex 32 >"secrets/$NAME"
done
for NAME in $MANUAL; do
	touch "secrets/$NAME"
done

echo "Wrote secrets/. Now fill: $MANUAL"
