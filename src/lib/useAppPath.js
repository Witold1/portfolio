'use client'

import {useEffect, useState} from 'react'

/**
 * Current path for both App Router and Pages Router shells.
 * Avoids `next/router` (Pages-only) crashing under `app/`.
 */
export function useAppPath() {
  const [path, setPath] = useState('/')

  useEffect(() => {
    const read = () => {
      const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
      let pathname = window.location.pathname || '/'
      if (base && pathname.startsWith(base)) {
        pathname = pathname.slice(base.length) || '/'
      }
      const search = window.location.search || ''
      const hash = window.location.hash || ''
      setPath(`${pathname}${search}${hash}`)
    }
    read()
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [])

  return path
}
