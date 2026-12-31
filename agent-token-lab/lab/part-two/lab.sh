#!/bin/sh
# ./lab.sh up | dry | guess nx20 | lock nx20 | run nx20 | measure nx20 | report | logs | clean
set -eu
cd "$(dirname "$0")"
if [ ! -f .env ]; then      # throwaway passwords for this lab only
  if [ "${1:-help}" != clean ] && docker volume inspect agent-token-lab-final_data > /dev/null 2>&1; then
    echo "There's still a database from an earlier download, and its password is gone. Run ./lab.sh clean first. Your record folder is kept."
    exit 1
  fi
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
