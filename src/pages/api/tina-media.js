import {
  assetsRepoAvailable,
  deleteOriginal,
  listMedia,
  readMediaFile,
  saveOriginal,
} from '../../lib/tina/assetsMediaServer'

export const config = {
  api: {
    bodyParser: false,
    sizeLimit: '100mb',
  },
}

function allowed() {
  return process.env.NODE_ENV !== 'production' || process.env.TINA_PUBLIC_IS_LOCAL === 'true'
}

async function readBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  return Buffer.concat(chunks)
}

function sendJson(res, status, body) {
  res.status(status).json(body)
}

export default async function handler(req, res) {
  if (!allowed()) {
    sendJson(res, 404, {message: 'Not found'})
    return
  }

  try {
    if (req.method === 'GET' && req.query.file) {
      const file = readMediaFile(String(req.query.file))
      if (!file) {
        sendJson(res, 404, {message: 'File not found in assets repo'})
        return
      }
      res.setHeader('Content-Type', file.contentType)
      res.setHeader('Cache-Control', 'private, max-age=60')
      res.status(200).send(file.buffer)
      return
    }

    if (req.method === 'GET') {
      const data = await listMedia({
        directory: req.query.directory,
        limit: req.query.limit,
        offset: req.query.offset,
        search: req.query.search,
        filesOnly: req.query.filesOnly === '1' || req.query.filesOnly === 'true',
      })
      sendJson(res, 200, {...data, assetsRepo: assetsRepoAvailable()})
      return
    }

    if (req.method === 'POST') {
      const directory = String(req.query.directory || '')
      const filename = String(req.query.filename || req.headers['x-filename'] || '')
      const buffer = await readBody(req)
      const media = saveOriginal({directory, filename, buffer})
      sendJson(res, 200, {media})
      return
    }

    if (req.method === 'DELETE') {
      deleteOriginal({
        directory: req.query.directory,
        filename: req.query.filename,
      })
      sendJson(res, 200, {ok: true})
      return
    }

    res.setHeader('Allow', 'GET, POST, DELETE')
    sendJson(res, 405, {message: 'Method not allowed'})
  } catch (err) {
    sendJson(res, 400, {message: err?.message || 'Media request failed'})
  }
}
