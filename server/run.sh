#!/usr/bin/env bash
# 서버 기동: 저장소 루트 .env → 환경 변수 → bootRun
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$REPO_ROOT/.env"

if [[ -f "$ENV_FILE" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  set +a
fi

if [[ -x ./gradlew ]]; then
  exec ./gradlew bootRun "$@"
else
  exec gradle bootRun "$@"
fi
