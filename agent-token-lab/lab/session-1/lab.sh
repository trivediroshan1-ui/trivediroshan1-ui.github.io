#!/bin/sh
# ./lab.sh up | dry | hand | lock | run nx01 nx06 | report | logs | clean
set -eu
cd "$(dirname "$0")"
if [ ! -f .env ]; then      # throwaway passwords for this lab only
  umask 077
  printf 'PG_PASSWORD=%s\nKC_ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 16)" "$(openssl rand -hex 16)" > .env
fi
case "${1:-help}" in
  up)    docker compose build lab && docker compose up -d db kc ;;
  logs)  docker compose logs --tail 60 kc ;;
  clean) docker compose --profile tools down --volumes --remove-orphans && rm -f .env record/.nx07-state.json
         echo "Containers, database and lab passwords deleted. Your record folder is kept." ;;
  *)     docker compose run --rm lab "$@" ;;
esac
