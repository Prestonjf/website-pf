#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

UPDATE_UV_DEPS="--locked"
UPDATE_NPM_DEPS="install"
for var in "$@"
do
    if [[ "$var" == "update" ]]; then
        UPDATE_UV_DEPS="--upgrade"
        UPDATE_NPM_DEPS="update"
    fi
done

cd ..
uv sync $UPDATE_UV_DEPS
cd ./scripts

cd ../backend/website-pf
uv sync $UPDATE_UV_DEPS
uv run pytest
cd ../..

cd ./infrastructure/cloudformation
uv sync $UPDATE_UV_DEPS
uv run pytest
cd ../..

cd ./frontend/website-pf
npm $UPDATE_NPM_DEPS
npm run test
cd ../..
