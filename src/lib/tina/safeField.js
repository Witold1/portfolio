import {tinaField} from 'tinacms/dist/react'

export function safeTinaField(doc, name) {
  try {
    return doc ? tinaField(doc, name) : undefined
  } catch {
    return undefined
  }
}
