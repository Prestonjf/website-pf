#!/bin/bash

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"

export FLASK_APP="$PROJECT_ROOT/backend/website-pf/src/website_pf_api/app.py"
export FLASK_ENV=development

cleanup() {
    if [ -n "${FLASK_PID:-}" ] && kill -0 "$FLASK_PID" 2>/dev/null; then
        kill "$FLASK_PID" 2>/dev/null
        wait "$FLASK_PID" 2>/dev/null
    fi
    if [ -n "${FRONTEND_PID:-}" ] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
        kill "$FRONTEND_PID" 2>/dev/null
        wait "$FRONTEND_PID" 2>/dev/null
    fi
}

trap cleanup EXIT
trap 'exit 130' INT TERM HUP

cd "$PROJECT_ROOT" || exit 1

flask run &
FLASK_PID=$!
npm start --prefix "$PROJECT_ROOT/frontend/website-pf" &
FRONTEND_PID=$!
wait "$FRONTEND_PID"
