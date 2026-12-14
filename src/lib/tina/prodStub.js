/** Production stand-in. `next build` resolves every `tinacms/*` import to this file. */

export function useTina({data} = {}) {
  return {data}
}

export function tinaField() {
  return undefined
}

export function TinaMarkdown() {
  return null
}

export function createClient() {
  return {queries: {}}
}
