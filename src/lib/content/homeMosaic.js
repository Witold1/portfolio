const MOSAIC_COUNT = 12

export function pickMosaicTiles(catalog, ids, count = MOSAIC_COUNT) {
  const list = Array.isArray(catalog) ? catalog.filter(Boolean) : []
  const byId = new Map(list.map((tile) => [String(tile.id), tile]))
  const wanted = (Array.isArray(ids) ? ids : [])
    .map((id) => byId.get(String(id)))
    .filter(Boolean)
  const out = [...wanted]
  for (const tile of list) {
    if (out.length >= count) break
    if (!out.some((entry) => String(entry.id) === String(tile.id))) out.push(tile)
  }
  return out.slice(0, count)
}
