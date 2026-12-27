#!/bin/sh
# ./lab.sh up | dry | lock | run | report | logs | clean
set -eu
cd "$(dirname "$0")"
if [ ! -f .env ]; then      # throwaway passwords for this lab only
  umask 077
  printf 'PG_PASSWORD=%s\nKC_ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 16)" "$(openssl rand -hex 16)" > .env
fi
case "${1:-help}" in
  logs)  docker compose logs --tail 40 kc vault ;;
  clean) docker compose down --volumes --remove-orphans && rm -f .env .lab-state.json
         echo "Containers, databases and lab passwords deleted. Your record folder is kept." ;;
  *)     python3 -B lab/lab.py "$@" ;;
esac
