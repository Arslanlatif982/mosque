#!/usr/bin/env bash
# Prepares a Linux server to host this website. Run once as root; safe to run again.
#   bash server-setup.sh mosque.devnstage.xyz
# Creates its own user, folder, service and nginx site. Other websites are left alone.
set -euo pipefail

DOMAIN="${1:-mosque.devnstage.xyz}"
APP=mosque
REPO=Arslanlatif982/mosque
PORT="${PORT:-3107}"
WEB="/var/www/$APP"
OPT="/opt/$APP"
NODE_VERSION=v24.24.0
NODE_SHA256=e18f625c59096773a08eabc889e41a9b44a265478ca3ad36441b66f8216dde17

say() { printf '\n== %s\n' "$*"; }
stop() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }

[[ $EUID -eq 0 ]] || stop "run this as root"
[[ $DOMAIN =~ ^[a-z0-9.-]+$ ]] || stop "that is not a valid domain name"
[[ $(uname -m) == x86_64 ]] || stop "this script supports x86_64 servers only"
for c in systemctl curl tar xz sha256sum visudo ss openssl flock sudo; do
  command -v "$c" >/dev/null || stop "the command '$c' is missing"
done
command -v nginx >/dev/null || stop "nginx is not installed. Send this message to Claude so the setup can match your web server"
nginx -t 2>/dev/null || stop "the current nginx settings already have an error. Run 'nginx -t' to see it"
if [[ -d /etc/nginx/sites-enabled ]]; then
  SITE="/etc/nginx/sites-available/$APP"; LINK="/etc/nginx/sites-enabled/$APP"
elif [[ -d /etc/nginx/conf.d ]]; then
  SITE="/etc/nginx/conf.d/$APP.conf"; LINK=""
else
  stop "could not find where nginx keeps its sites"
fi
if ! systemctl is-active --quiet "$APP" && ss -ltnH "sport = :$PORT" | grep -q .; then
  stop "port $PORT is in use. Run again with another one, for example: PORT=3207 bash $0 $DOMAIN"
fi
if [[ -e $WEB && ! -e $OPT ]]; then stop "$WEB already exists and was not made by this script"; fi

say "User and folders"
id "$APP" &>/dev/null || useradd --system --no-create-home --home-dir "$WEB" --shell /usr/sbin/nologin "$APP"
install -d -m 755 "$OPT"
install -d -m 755 -o "$APP" -g "$APP" "$WEB" "$WEB/releases"

say "Node.js, for this website only"
if [[ "$("$OPT/node/bin/node" -v 2>/dev/null || true)" != "$NODE_VERSION" ]]; then
  tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
  curl -fsSL "https://nodejs.org/dist/$NODE_VERSION/node-$NODE_VERSION-linux-x64.tar.xz" -o "$tmp/node.tar.xz"
  echo "$NODE_SHA256  $tmp/node.tar.xz" | sha256sum -c - >/dev/null || stop "the Node.js download is damaged"
  install -d "$tmp/node"
  tar -xJf "$tmp/node.tar.xz" -C "$tmp/node" --strip-components=1 --no-same-owner
  rm -rf "$OPT/node"; mv "$tmp/node" "$OPT/node"; chmod 755 "$OPT/node"
fi

say "Settings file"
# Keys such as STRIPE_SECRET_KEY go here. Only root can read it.
if [[ ! -e /etc/$APP.env ]]; then
  install -m 600 /dev/null "/etc/$APP.env"
  echo "NEXT_PUBLIC_SITE_URL=https://$DOMAIN" > "/etc/$APP.env"
fi

say "Website service"
cat > "/etc/systemd/system/$APP.service" <<UNIT
[Unit]
Description=Inverclyde Muslim Centre website
After=network-online.target
Wants=network-online.target

[Service]
User=$APP
WorkingDirectory=$WEB/current
EnvironmentFile=/etc/$APP.env
Environment=NODE_ENV=production HOSTNAME=127.0.0.1 PORT=$PORT
ExecStart=$OPT/node/bin/node server.js
Restart=on-failure
RestartSec=3
NoNewPrivileges=yes
PrivateTmp=yes
ProtectHome=yes
ProtectSystem=strict
ReadWritePaths=$WEB

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable "$APP" 2>/dev/null

say "Automatic updates"
# Every minute the server asks GitHub for the newest published version. No keys are involved.
cat > "$OPT/update" <<UPDATE
#!/usr/bin/env bash
set -euo pipefail
umask 022
WEB="$WEB"; APP="$APP"; PORT="$PORT"; FROM="https://github.com/$REPO/releases"
UPDATE
cat >> "$OPT/update" <<'UPDATE'
exec 9>"$WEB/.lock"; flock -n 9 || exit 0
read -r id sum < <(curl -fsSL -m 30 "$FROM/latest/download/version.txt") || { echo "Could not read the newest version" >&2; exit 1; }
[[ $id =~ ^server-[0-9]+-[0-9]+$ && $sum =~ ^[0-9a-f]{64}$ ]] || { echo "The version file is not valid" >&2; exit 1; }
new="$WEB/releases/$id"
old=$(readlink "$WEB/current" || true)
[[ $old != "$new" ]] || exit 0
[[ $(cat "$WEB/.failed" 2>/dev/null || true) != "$id" ]] || exit 0

file="$WEB/.download"
trap 'rm -f "$file"' EXIT
curl -fsSL -m 600 "$FROM/download/$id/site.tar.gz" -o "$file"
echo "$sum  $file" | sha256sum -c - >/dev/null || { echo "The download is damaged" >&2; exit 1; }
rm -rf "$new"; mkdir "$new"
tar -xzf "$file" -C "$new"

point() { ln -sfn "$1" "$WEB/.next-current"; mv -T "$WEB/.next-current" "$WEB/current"; sudo -n /usr/bin/systemctl restart "$APP"; }
healthy() { for _ in {1..20}; do sleep 1; curl -fsS -o /dev/null -m 5 "http://127.0.0.1:$PORT/" 2>/dev/null && return 0; done; return 1; }

if point "$new" && healthy; then
  echo "Published $id"
else
  echo "$id did not start" >&2
  echo "$id" > "$WEB/.failed"
  if [[ -n $old && -d $old ]]; then point "$old"; healthy && echo "The previous version is back" >&2; else rm -f "$WEB/current"; fi
  rm -rf "$new"
  exit 1
fi
find "$WEB/releases" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | sort -rn | tail -n +4 | cut -d' ' -f2- |
  while read -r d; do [[ $d == "$new" || $d == "$old" ]] || rm -rf "$d"; done
UPDATE
chmod 755 "$OPT/update"
printf '%s ALL=(root) NOPASSWD: /usr/bin/systemctl restart %s\n' "$APP" "$APP" > "$OPT/sudoers"
visudo -cqf "$OPT/sudoers" || stop "the permission rule was not accepted"
install -m 440 "$OPT/sudoers" "/etc/sudoers.d/$APP"; rm "$OPT/sudoers"
cat > "/etc/systemd/system/$APP-update.service" <<UNIT
[Unit]
Description=Fetch the newest version of the Inverclyde Muslim Centre website
After=network-online.target

[Service]
Type=oneshot
User=$APP
ExecStart=$OPT/update
TimeoutStartSec=900
UNIT
cat > "/etc/systemd/system/$APP-update.timer" <<UNIT
[Unit]
Description=Check for a new version of the Inverclyde Muslim Centre website

[Timer]
OnBootSec=1min
OnUnitInactiveSec=1min

[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload

say "First version"
systemctl start "$APP-update.service" || stop "the website could not start. Run 'journalctl -n 30 -u $APP -u $APP-update' and send the result to Claude"
systemctl enable --now "$APP-update.timer" 2>/dev/null

say "nginx site"
if [[ ! -e $SITE ]]; then
  V6=""; [[ ! -s /proc/net/if_inet6 ]] || V6="listen [::]:80; listen [::]:443 ssl;"
  # Cloudflare gives visitors the public certificate. This one covers Cloudflare to this server.
  [[ -f $OPT/tls.key ]] || (umask 077; openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=$DOMAIN" \
    -addext "subjectAltName=DNS:$DOMAIN" -keyout "$OPT/tls.key" -out "$OPT/tls.crt" 2>/dev/null)
  cat > "$SITE" <<NGINX
server {
    listen 80;
    listen 443 ssl;
    $V6
    server_name $DOMAIN;
    ssl_certificate $OPT/tls.crt;
    ssl_certificate_key $OPT/tls.key;
    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINX
  [[ -z $LINK ]] || ln -sfn "$SITE" "$LINK"
  if ! nginx -t 2>/dev/null; then
    rm -f "$SITE" ${LINK:+"$LINK"}
    stop "nginx did not accept the new site, so it was removed"
  fi
  systemctl reload nginx
fi

code=$(curl -sk --noproxy "$DOMAIN" -o /dev/null -m 20 -w '%{http_code}' --resolve "$DOMAIN:443:127.0.0.1" "https://$DOMAIN/" || true)
[[ $code == 200 ]] || stop "the website runs, but nginx answered '$code' for $DOMAIN. Send this message to Claude"

printf '\nDONE: https://%s is ready. New versions from GitHub appear by themselves.\n' "$DOMAIN"
