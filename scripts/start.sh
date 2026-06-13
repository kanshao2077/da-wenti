#!/bin/bash
set -Eeuo pipefail

COZE_WORKSPACE_PATH="${COZE_WORKSPACE_PATH:-$(pwd)}"
PORT=5000
DEPLOY_RUN_PORT="${DEPLOY_RUN_PORT:-$PORT}"

start_keepalive() {
    cd "${COZE_WORKSPACE_PATH}"
    # 启动 keep-alive 脚本保持服务唤醒
    if [ -f "./keep-alive.sh" ]; then
        nohup ./keep-alive.sh > /dev/null 2>&1 &
        echo "Keep-alive service started"
    fi
}

start_service() {
    cd "${COZE_WORKSPACE_PATH}"
    echo "Starting HTTP service on port ${DEPLOY_RUN_PORT} for deploy..."
    npx next start --port ${DEPLOY_RUN_PORT}
}

echo "Starting HTTP service on port ${DEPLOY_RUN_PORT} for deploy..."
start_keepalive
start_service
