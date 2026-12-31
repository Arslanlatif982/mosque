#!/usr/bin/env bash
# Prepares a Linux server to host this website. Run once as root; safe to run again.
#   bash server-setup.sh mosque.devnstage.xyz
# Creates its own user, folder, service and nginx site. Other websites are left alone.
set -euo pipefail

DOMAIN="${1:-mosque.devnstage.xyz}"
APP=mosque
PORT="${PORT:-3107}"
WEB="/var/www/$APP"
OPT="/opt/$APP"
NODE_VERSION=v24.24.0
NODE_SHA256=e18f625c59096773a08eabc889e41a9b44a265478ca3ad36441b66f8216dde17

say() { printf '\n== %s\n' "$*"; }
stop() { printf '\nSTOPPED: %s\nNothing after this point was changed.\n' "$*" >&2; exit 1; }

[[ $EUID -eq 0 ]] || stop "run this as root"
[[ $DOMAIN =~ ^[a-z0-9.-]+$ ]] || stop "that is not a valid domain name"
[[ $(uname -m) == x86_64 ]] || stop "this script supports x86_64 servers only"
for c in systemctl curl tar xz sha256sum visudo ssh-keygen ss; do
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
id "$APP" &>/dev/null || useradd --system --create-home --home-dir "/home/$APP" --shell /bin/bash "$APP"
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

say "Publishing command"
# GitHub's key can run this and nothing else.
cat > "$OPT/release" <<RELEASE
#!/usr/bin/env bash
set -euo pipefail
umask 022
WEB="$WEB"; APP="$APP"; PORT="$PORT"
RELEASE
cat >> "$OPT/release" <<'RELEASE'
id="${SSH_ORIGINAL_COMMAND:-}"
[[ $id =~ ^[0-9a-f]{40}-[0-9]+$ ]] || { echo "Expected a release id" >&2; exit 1; }
exec 9>"$WEB/.lock"; flock -w 120 9
new="$WEB/releases/$id"
old=$(readlink "$WEB/current" || true)
[[ ! -e $new ]] || { echo "Release $id already exists" >&2; exit 1; }
mkdir "$new"
tar -xzf - -C "$new" && [[ -f $new/server.js ]] || { rm -rf "$new"; echo "The upload was incomplete" >&2; exit 1; }

point() { ln -s "$1" "$WEB/.next-current"; mv -T "$WEB/.next-current" "$WEB/current"; sudo -n /usr/bin/systemctl restart "$APP"; }
healthy() { for _ in {1..20}; do sleep 1; curl -fsS -o /dev/null -m 5 "http://127.0.0.1:$PORT/" 2>/dev/null && return 0; done; return 1; }

rm -f "$WEB/.next-current"
if point "$new" && healthy; then
  echo "Published $id"
else
  echo "The new version did not start" >&2
  if [[ -n $old && -d $old ]]; then point "$old"; healthy && echo "The previous version is back" >&2; fi
  rm -rf "$new"
  exit 1
fi
ls -1dt "$WEB"/releases/*/ | tail -n +4 | while read -r d; do [[ ${d%/} == "$new" ]] || rm -rf "$d"; done
RELEASE
chmod 755 "$OPT/release"
printf '%s ALL=(root) NOPASSWD: /usr/bin/systemctl restart %s\n' "$APP" "$APP" > "$OPT/sudoers"
visudo -cqf "$OPT/sudoers" || stop "the permission rule was not accepted"
install -m 440 "$OPT/sudoers" "/etc/sudoers.d/$APP"; rm "$OPT/sudoers"

say "Key for GitHub"
install -d -m 700 -o "$APP" -g "$APP" "/home/$APP/.ssh"
KEY="/root/$APP-github-key"
# The public half stays behind, so running this again keeps the key GitHub already has.
# To replace the key, delete $KEY.pub first.
[[ -f $KEY.pub ]] || { rm -f "$KEY"; ssh-keygen -q -t ed25519 -N "" -C "$APP-github" -f "$KEY"; }
echo "restrict,command=\"$OPT/release\" $(cat "$KEY.pub")" > "/home/$APP/.ssh/authorized_keys"
chown "$APP:$APP" "/home/$APP/.ssh/authorized_keys"; chmod 600 "/home/$APP/.ssh/authorized_keys"

say "nginx site"
if [[ ! -e $SITE ]]; then
  V6=""; [[ ! -s /proc/net/if_inet6 ]] || V6="listen [::]:80;"
  cat > "$SITE" <<NGINX
server {
    listen 80;
    $V6
    server_name $DOMAIN;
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

cat <<DONE

The server is ready. To finish:

1. Copy these into GitHub, under Settings > Secrets and variables > Actions > Secrets.
   Do not paste them in a chat.
     SERVER_HOST         this server's IP address
     SERVER_KNOWN_HOSTS  the line shown by:  awk '{print "server", \$1, \$2}' /etc/ssh/ssh_host_ed25519_key.pub
     SERVER_KEY          everything shown by:  cat $KEY
   Then delete the key from here:  rm $KEY

2. When $DOMAIN opens, turn on https:  certbot --nginx -d $DOMAIN
DONE
