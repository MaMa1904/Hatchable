#!/bin/sh
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || { echo "Please install Node.js 20.9 or newer from https://nodejs.org"; exit 1; }
npm install && npm run build && npm start
