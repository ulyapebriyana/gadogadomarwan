// npm run dev: the API (restarts on change) and Vite together; Ctrl+C stops both.
import { spawn } from 'node:child_process'

const procs = [
  spawn('node', ['--watch', '--no-warnings=ExperimentalWarning', 'server/index.js'], { stdio: 'inherit' }),
  spawn('npx', ['vite'], { stdio: 'inherit' }),
]
const stop = () => { for (const p of procs) p.kill('SIGTERM'); process.exit() }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
for (const p of procs) p.on('exit', (code) => { if (code) stop() })
