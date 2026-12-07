#!/usr/bin/env bash
# Lepas <domain> dan www.<domain> dari Worker lain (terutama `jembatan`, penerus ke akun lama) sebelum Worker <service>
# di akun Cloudflare baru dipasang langsung. Pemilik, 7 Des 2026: „putuskan koneksi ke akun CF_Lama, gunakan CF yg baru“
# — selama jembatan memegang custom domain, Cloudflare menolak pemasangan (code 100116) dan situs tetap dilayani akun lama.
#
#   bash scripts/lepas-domain-lain.sh <domain> <service>
#
# Hanya menghapus: custom domain host itu yang milik Worker lain, dan route zona yang menunjuk ke `jembatan` untuk host
# itu. Record DNS tidak disentuh. Butuh CLOUDFLARE_API_KEY, CLOUDFLARE_EMAIL, CLOUDFLARE_ACCOUNT_ID. Tak pernah mencetak kunci.
set -eu
DOMAIN="$1"; SERVICE="$2"
CF=https://api.cloudflare.com/client/v4
api() { curl -s --max-time 30 -H "X-Auth-Key: ${CLOUDFLARE_API_KEY}" -H "X-Auth-Email: ${CLOUDFLARE_EMAIL}" "$@"; }
ZONE_ID=$(api "$CF/zones?name=${DOMAIN}&account.id=${CLOUDFLARE_ACCOUNT_ID}" | jq -r '.result[0]?.id // empty')
if [ -z "$ZONE_ID" ]; then echo "zona ${DOMAIN} tidak ada di akun ini — tidak ada yang dilepas"; exit 0; fi
for host in "$DOMAIN" "www.$DOMAIN"; do
  api "$CF/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/domains?hostname=$host" \
    | jq -r --arg s "$SERVICE" --arg h "$host" '.result[]? | select(.hostname == $h and .service != $s) | "\(.id) \(.service)"' \
    | while read -r id svc; do
        api -X DELETE "$CF/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/domains/$id" >/dev/null && echo "lepas custom domain $host dari Worker $svc"
      done
done
api "$CF/zones/$ZONE_ID/workers/routes" \
  | jq -r --arg d "$DOMAIN" '.result[]? | select(.script == "jembatan") | select((.pattern | split("/")[0]) as $h | $h == $d or $h == "www." + $d or $h == "*" + $d or $h == "*." + $d) | "\(.id) \(.pattern)"' \
  | while read -r id pat; do
      api -X DELETE "$CF/zones/$ZONE_ID/workers/routes/$id" >/dev/null && echo "hapus route jembatan $pat"
    done
echo "${DOMAIN}: siap dipasang langsung ke Worker ${SERVICE}"
