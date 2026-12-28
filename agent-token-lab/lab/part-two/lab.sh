#!/bin/sh
# ./lab.sh up | dry | guess nx20 | lock nx20 | run nx20 | report | logs | clean
set -eu
cd "$(dirname "$0")"
if [ ! -f .env ]; then      # throwaway passwords for this lab only
  umask 077
  printf 'PG_PASSWORD=%s\nKC_ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 16)" "$(openssl rand -hex 16)" > .env
fi
case "${1:-help}" in
  up)    docker compose build lab && docker compose up -d db kc ;;
  logs)  docker compose logs --tail 60 kc ;;
  clean) docker compose --profile tools down --volumes --remove-orphans && rm -f .env
         echo "Containers, database and lab passwords deleted. Your record folder is kept." ;;
  *)     docker compose run --rm lab "$@" ;;
esac
