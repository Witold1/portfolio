/**
 * Drop `undefined` keys so values stay JSON-serializable for client props.
 */
export function stripUndefined(value) {
  if (Array.isArray(value)) return value.map(stripUndefined)
  if (value && typeof value === 'object') {
    const out = {}
    for (const [key, child] of Object.entries(value)) {
      if (child === undefined) continue
      out[key] = stripUndefined(child)
    }
    return out
  }
  return value
}
