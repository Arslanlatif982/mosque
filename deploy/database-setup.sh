#!/usr/bin/env bash
# Gives the website its own PostgreSQL database on this server. Run once as root; safe to run again.
# It makes one user and one database, both called mosque_site, and leaves every other database alone.
# The website then copies in everything that was saved in files. The files stay where they are.
set -euo pipefail
cd /

APP=mosque
NAME=mosque_site
SETTINGS="/etc/$APP.env"
stop() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }
pg() { sudo -u postgres psql -X -q -A -t -v ON_ERROR_STOP=1 "$@"; }

[[ $EUID -eq 0 ]] || stop "run this as root"
[[ -f $SETTINGS && -e /var/www/$APP/current/server.js ]] || stop "the website is not installed on this server yet"
grep -q "pg_advisory" -r "/var/www/$APP/current/.next/server" 2>/dev/null || stop "the website is not on the version that uses a database yet. Wait two minutes and run this again"
command -v psql >/dev/null || stop "the command 'psql' is missing. If PostgreSQL runs in Docker, send this message to Claude"
id postgres &>/dev/null || stop "there is no 'postgres' user here. If PostgreSQL runs in Docker, send this message to Claude"
version=$(pg -c "show server_version_num") || stop "PostgreSQL did not answer. Check it with: systemctl status postgresql"
(( version >= 130000 )) || stop "PostgreSQL 13 or newer is needed"
port=$(pg -c "show port")

owner=$(pg -c "select pg_get_userbyid(datdba) from pg_database where datname = '$NAME'")
[[ -z $owner || $owner == "$NAME" ]] || stop "a database called $NAME already exists and belongs to '$owner'"

printf '\n== Database\n'
password=$(openssl rand -hex 24)
# The password goes in through standard input, so it never shows in the list of running programs.
if [[ -z $(pg -c "select 1 from pg_roles where rolname = '$NAME'") ]]; then
  pg <<<"create role $NAME login nosuperuser nocreatedb nocreaterole password '$password'"
else
  pg <<<"alter role $NAME password '$password'"
fi
[[ -n $owner ]] || pg -c "create database $NAME owner $NAME encoding 'UTF8' template template0"
pg -c "revoke all on database $NAME from public"

url="postgresql://$NAME:$password@127.0.0.1:$port/$NAME"
PGPASSWORD=$password psql -X -q -h 127.0.0.1 -p "$port" -U "$NAME" -d "$NAME" -c "select 1" >/dev/null ||
  stop "the new user could not log in. Send this message to Claude. The website was not changed"

printf '\n== Website\n'
backup=$(mktemp "$SETTINGS.XXXXXX"); cat "$SETTINGS" > "$backup"
new=$(mktemp "$SETTINGS.XXXXXX"); trap 'rm -f "$new" "$backup"' EXIT
{ grep -v '^DATABASE_URL=' "$SETTINGS" || true; echo "DATABASE_URL=$url"; } > "$new"
chmod 600 "$new"; mv "$new" "$SETTINGS"
systemctl restart "$APP"

web_port=$(systemctl show "$APP" -p Environment --value | tr ' ' '\n' | sed -n 's/^PORT=//p')
ready=""
for _ in {1..20}; do
  sleep 1
  curl -fsS -o /dev/null -m 5 "http://127.0.0.1:$web_port/" 2>/dev/null || continue
  ready=$(pg -d "$NAME" -c "select value from settings where name = 'files-imported'" 2>/dev/null || true)
  [[ -z $ready ]] || break
done
if [[ -z $ready ]]; then
  cat "$backup" > "$SETTINGS"; systemctl restart "$APP"
  stop "the website could not use the database, so it is back on files. Run 'journalctl -n 30 -u $APP' and send the result to Claude"
fi
pg -d "$NAME" -F ' ' -c "select 'Edited parts:', count(*) from content union all select 'Messages:', count(*) from messages union all select 'Logins:', count(*) from users"
printf '\nDONE: the website now keeps its content in the PostgreSQL database %s.\n' "$NAME"
