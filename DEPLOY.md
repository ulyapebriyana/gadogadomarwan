# Deploy Gado-gado & Ketupat Marwan

Produksi: https://gadogadomarwan.upygroup.com, di VPS `/var/www/gadogadomarwan.upygroup.com`,
dijalankan PM2 (`gadogadomarwan.upygroup.com`) di port 3460 di belakang Nginx dan Cloudflare.

## Update versi baru
1. Di laptop: commit lalu `git push`.
2. Di VPS: `bash /var/www/gadogadomarwan.upygroup.com/deploy/update.sh`

## File yang hanya ada di VPS (tidak di GitHub)
- `.env`: `ADMIN_PASSWORD` (kata sandi /admin) dan `PORT=3460`
- `data/warung.db`: database menu dan pesanan. Cadangkan rutin, misalnya
  `sqlite3 data/warung.db ".backup data/backup-$(date +%F).db"`

## Pemasangan pertama (sudah dilakukan)
```bash
git clone https://github.com/ulyapebriyana/gadogadomarwan.git /var/www/gadogadomarwan.upygroup.com
cd /var/www/gadogadomarwan.upygroup.com
npm ci && npm run build
printf 'ADMIN_PASSWORD=%s\nPORT=3460\n' "$(openssl rand -base64 18)" > .env && chmod 600 .env
pm2 start ecosystem.config.cjs && pm2 save
cp deploy/nginx.conf /etc/nginx/conf.d/gadogadomarwan.upygroup.com.conf
nginx -t && systemctl reload nginx
certbot --nginx -d gadogadomarwan.upygroup.com
```
