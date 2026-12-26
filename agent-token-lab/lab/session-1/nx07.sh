#!/bin/sh
# NX-07: back up on Monday, remove access on Tuesday, restore on Wednesday. Six restores, about 8 minutes.
# It replaces this lab's own Keycloak database. Run it last. "./nx07.sh --blind" hides the results.
set -eu
cd "$(dirname "$0")"
BLIND="${1:-}"
lab() { ./lab.sh nx07 "$@" $BLIND; }
backup()  { docker compose exec -T db pg_dump -U keycloak -Fc -f /tmp/monday.dump keycloak; }
stop_kc() { docker compose stop kc; }
start_kc() { docker compose start kc; }
restore() {
  docker compose exec -T db dropdb -U keycloak --force --maintenance-db=postgres keycloak
  docker compose exec -T db createdb -U keycloak --maintenance-db=postgres keycloak
  docker compose exec -T db pg_restore -U keycloak -d keycloak --exit-on-error /tmp/monday.dump
}
if [ -n "${LAB_TEST_HOOKS:-}" ]; then . "$LAB_TEST_HOOKS"; fi
lab prepare
echo "Monday: backup";  backup
echo "Tuesday: removals"; lab remove
for s in none all off_a off_b off_c off_ab; do
  echo "Wednesday: restore, then measure with controls: $s"
  stop_kc; restore; start_kc
  lab measure "$s"
done
lab finish
