/**
 * Static export for GitHub/GitLab Pages.
 * Public pages still read content/ only.
 * When TinaCloud credentials are present, build and ship `/admin`, and keep
 * Tina visual-editing clients on the public pages for the Cloud preview.
 * Local media/gallery API routes stay out of the export.
 */
import {existsSync, renameSync, rmSync} from 'node:fs'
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

function cloudEnabled() {
  return Boolean(
    String(process.env.NEXT_PUBLIC_TINA_CLIENT_ID || '').trim() &&
      String(process.env.TINA_TOKEN || '').trim(),
  )
}

const hidApi = existsSync(apiDir)
if (hidApi) renameSync(apiDir, apiHidden)

let hidAdmin = false

try {
  if (cloudEnabled()) {
    await run('node', ['scripts/patch-tina-datalayer.mjs'])
    await run('npx', ['tinacms', 'build'])
    await run('node', ['scripts/patch-tina-client-token.mjs'])
  } else if (existsSync(adminDir)) {
    renameSync(adminDir, adminHidden)
    hidAdmin = true
  }

  await run('npx', ['next', 'build'], {STATIC_EXPORT: '1'})

  // Tina writes public/admin/.gitignore for index.html and assets/.
  // peaceiris/actions-gh-pages honors that file, so Pages would publish
  // only admin/.gitignore and /admin would 404.
  const exportedAdminIgnore = path.join(root, 'out', 'admin', '.gitignore')
  if (existsSync(exportedAdminIgnore)) rmSync(exportedAdminIgnore)

  const token = String(process.env.TINA_TOKEN || '').trim()
  if (token) {
    const {readdirSync, readFileSync, statSync} = await import('node:fs')
    const leaked = []
    const walk = (dir) => {
      for (const name of readdirSync(dir)) {
        const next = path.join(dir, name)
        if (statSync(next).isDirectory()) walk(next)
        else if (/\.(html|js|json|txt|map)$/i.test(name) && readFileSync(next, 'utf8').includes(token)) {
          leaked.push(path.relative(root, next))
        }
      }
    }
    const outDir = path.join(root, 'out')
    if (existsSync(outDir)) walk(outDir)
    if (leaked.length) {
      throw new Error(`TINA_TOKEN leaked into static export: ${leaked.slice(0, 5).join(', ')}`)
    }
  }
} finally {
  if (hidApi && existsSync(apiHidden)) renameSync(apiHidden, apiDir)
  if (hidAdmin && existsSync(adminHidden)) renameSync(adminHidden, adminDir)
}
