#!/bin/sh
# Baut die Website und laedt sie per SFTP in den Hetzner-Webspace (Ordner public_html).
# Anmeldung ueber den SSH-Schluessel dieses Macs, es wird kein Passwort gebraucht.
# Aufruf:  sh scripts/deploy-hetzner.sh
set -e
cd "$(dirname "$0")/.."

ZIEL="g7waky@www43.your-server.de"
SCHLUESSEL="$HOME/.ssh/fundament_it_hetzner"

npm run build

sftp -q -i "$SCHLUESSEL" -o IdentitiesOnly=yes -o BatchMode=yes -b - "$ZIEL" <<'SFTP'
cd public_html
-mkdir assets
-mkdir projekte
put -r dist/assets
put -r dist/projekte
put dist/index.html
put dist/favicon.svg
put dist/icons.svg
put dist/robots.txt
put dist/.htaccess
SFTP

echo "Fertig: Website ist hochgeladen."
