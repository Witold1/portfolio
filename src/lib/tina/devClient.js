/**
 * Client entry points for visual editing.
 * Uncredentialed production builds replace this module with `devClient.prod.js`.
 */

import {tinaVisualClientEnabled} from './visualEnabled'

export function devSafeTinaField(doc, field) {
  if (!tinaVisualClientEnabled()) return undefined
  return require('./safeField').safeTinaField(doc, field)
}
