/**
 * Static export for GitHub/GitLab Pages.
 * Reads content/ only. Tina stays on `npm run dev` and is not part of this build.
 */
import {existsSync, renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const apiDir = path.join(root, 'src', 'pages', 'api')
const apiHidden = path.join(root, '.api-hidden-for-export')
const adminDir = path.join(root, 'public', 'admin')
const adminHidden = path.join(root, '.admin-hidden-for-export')

function run(command, args, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32',
      env: {...process.env, ...env},
    })
    child.on('exit', (code) => {
      if (code === 0) resolve()
      else reject(new Error(`${command} ${args.join(' ')} exited with ${code}`))
    })
  })
}

const hidApi = existsSync(apiDir)
if (hidApi) renameSync(apiDir, apiHidden)
const hidAdmin = existsSync(adminDir)
if (hidAdmin) renameSync(adminDir, adminHidden)

try {
  await run('npx', ['next', 'build'], {STATIC_EXPORT: '1'})
} finally {
  if (hidApi && existsSync(apiHidden)) renameSync(apiHidden, apiDir)
  if (hidAdmin && existsSync(adminHidden)) renameSync(adminHidden, adminDir)
}

