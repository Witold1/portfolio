/**
 * Client entry points for the local editor.
 * `process.env.NODE_ENV` is inlined, so production bundles drop the `require`s
 * and never load `tinacms`.
 */

export function devSafeTinaField(doc, field) {
  if (process.env.NODE_ENV !== 'development') return undefined
  return require('./safeField').safeTinaField(doc, field)
}
