/**
 * Visual editing is on for local `next dev`, and for a credentialed Cloud
 * static build. Uncredentialed production builds keep the public pages free of Tina.
 */

export function tinaVisualEditingEnabled() {
  if (process.env.NODE_ENV === 'development') return true
  if (process.env.TINA_PUBLIC_IS_LOCAL === 'true') return true
  return Boolean(
    String(process.env.NEXT_PUBLIC_TINA_CLIENT_ID || '').trim() &&
      String(process.env.TINA_TOKEN || '').trim(),
  )
}

/** Browser-safe check. `TINA_TOKEN` is build-time only and must stay off the client. */
export function tinaVisualClientEnabled() {
  if (process.env.NODE_ENV === 'development') return true
  return Boolean(String(process.env.NEXT_PUBLIC_TINA_CLIENT_ID || '').trim())
}
