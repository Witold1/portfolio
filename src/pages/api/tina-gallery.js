import {loadTinaGalleryPayload} from '../../lib/tina/loadGallery'

function allowed() {
  return process.env.NODE_ENV !== 'production' || process.env.TINA_PUBLIC_IS_LOCAL === 'true'
}

export default async function handler(req, res) {
  if (!allowed()) {
    res.status(404).json({message: 'Not found'})
    return
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    res.status(405).json({message: 'Method not allowed'})
    return
  }
  const slug = Array.isArray(req.query.slug) ? req.query.slug[0] : req.query.slug
  const payload = await loadTinaGalleryPayload(slug)
  if (!payload) {
    res.status(404).json({message: 'Gallery document not found'})
    return
  }
  res.status(200).json(payload)
}
