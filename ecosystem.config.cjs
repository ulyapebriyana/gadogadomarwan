// PM2 di VPS: pm2 start ecosystem.config.cjs && pm2 save
module.exports = {
  apps: [
    {
      name: 'gadogadomarwan.upygroup.com',
      script: 'server/index.js',
      cwd: __dirname,
      node_args: '--no-warnings=ExperimentalWarning',
      env: { NODE_ENV: 'production' }, // PORT dan ADMIN_PASSWORD dibaca dari .env
      max_memory_restart: '200M',
    },
  ],
}
