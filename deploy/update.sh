#!/usr/bin/env bash
# Jalankan di VPS untuk memasang versi terbaru dari GitHub:
#   bash /var/www/gadogadomarwan.upygroup.com/deploy/update.sh
set -euo pipefail
cd /var/www/gadogadomarwan.upygroup.com
git pull --ff-only
npm ci --no-audit --no-fund
npm run build
pm2 reload ecosystem.config.cjs --update-env
pm2 save
echo "Selesai: https://gadogadomarwan.upygroup.com"
