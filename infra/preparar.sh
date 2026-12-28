#!/bin/bash
# =============================================================================
# Prepara la VPS para el portfolio. Se corre una vez como root; es idempotente.
# Sólo crea /var/www/tomaspeschiutta y AGREGA bloques al final del Caddyfile: no toca los de
# ArgenCore ni Cuentik. Si la configuración no valida, vuelve a la copia anterior.
# =============================================================================
set -euo pipefail
C=/etc/caddy/Caddyfile
install -d -m 755 /var/www/tomaspeschiutta /var/www/tomaspeschiutta/versiones
if grep -q '^tomaspeschiutta.com.ar {' $C; then echo "Caddy ya estaba"; exit 0; fi
COPIA="$C.antes-de-tomaspeschiutta.$(date +%s)"
cp -p $C "$COPIA"
cat >> $C <<'EOF'

# Portfolio de Tomás Peschiutta: archivos estáticos.
(tomaspeschiutta) {
	root * /var/www/tomaspeschiutta/actual
	encode zstd gzip
	header {
		X-Content-Type-Options nosniff
		Referrer-Policy strict-origin-when-cross-origin
		X-Frame-Options SAMEORIGIN
		Cache-Control "public, max-age=0, must-revalidate"
	}
	header /assets/img/* Cache-Control "public, max-age=604800"
	file_server
	handle_errors {
		rewrite * /404.html
		file_server
	}
}

tomaspeschiutta.com.ar {
	import tomaspeschiutta
}

www.tomaspeschiutta.com.ar {
	redir https://tomaspeschiutta.com.ar{uri} permanent
}

# Dirección provisoria, para verlo antes de que ande el dominio.
tomaspeschiutta.187-127-27-35.sslip.io {
	import tomaspeschiutta
	header X-Robots-Tag noindex
}
EOF
if ! caddy validate --config $C --adapter caddyfile >/tmp/caddy-validar.log 2>&1; then
  tail -5 /tmp/caddy-validar.log; cp -p "$COPIA" $C; echo "no validó: se restauró la copia"; exit 1
fi
systemctl reload caddy
echo "Caddy recargado; copia en $COPIA"
