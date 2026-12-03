#!/bin/zsh
cd "$(dirname "$0")"

if [ -x "./.tools/node/bin/node" ]; then
  export PATH="$(pwd)/.tools/node/bin:$PATH"
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Không tìm thấy Node.js. Vui lòng cài đặt Node.js LTS tại https://nodejs.org hoặc chạy: brew install node"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Đang cài đặt thư viện..."
  npm install
fi

if [ ! -d "dist" ]; then
  echo "Đang build giao diện..."
  npm run build
fi

echo "Khởi động YÊN Paper & Card tại http://localhost:3001 ..."
open "http://localhost:3001" 2>/dev/null || true
NODE_ENV=production node server/index.js
