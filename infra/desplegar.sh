#!/bin/bash
# =============================================================================
# Publica el portfolio en la VPS (la misma de ArgenCore y Cuentik). Son archivos estáticos:
# se suben a una carpeta nueva y recién al final se cambia el enlace `actual`, así el sitio
# nunca queda a medias. Quedan las tres últimas versiones por si hay que volver atrás.
#
#   bash infra/desplegar.sh
# =============================================================================
set -euo pipefail

VPS="root@187.127.27.35"
CLAVE="$HOME/.ssh/argencore_vps"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="$(date +%Y%m%d%H%M%S)"

# assets/images son las imágenes del sitio anterior: ya no se usan y no se publican.
tar czf - -C "$RAIZ/public" --exclude=./assets/images --exclude=./.vscode --exclude=./README.md . |
  ssh -i "$CLAVE" -o BatchMode=yes "$VPS" "
    set -euo pipefail
    cd /var/www/tomaspeschiutta
    mkdir -p versiones/$VERSION
    tar xzf - --no-same-owner -C versiones/$VERSION
    test -s versiones/$VERSION/index.html
    chmod -R u=rwX,go=rX versiones/$VERSION
    ln -sfn versiones/$VERSION actual.nuevo && mv -T actual.nuevo actual
    ls -1d versiones/2* | sort | head -n -3 | xargs -r rm -rf
    echo publicado $VERSION"
