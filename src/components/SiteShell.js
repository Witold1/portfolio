'use client'

import {useEffect} from 'react'
import Telemetry from './Telemetry'
import Navbar from './Navbar'
import Footer from './Footer'
import DebugSectionGate from './DebugSectionGate'
import ScrollToTop from './ScrollToTop'
import {AdminPrefsProvider} from './admin/AdminPrefsProvider'
import {applyThemePreference, readStoredPreference} from '../lib/theme'

/** Shared chrome for every page. */
export default function SiteShell({children}) {
  useEffect(() => {
    applyThemePreference(readStoredPreference())

    const media = window.matchMedia('(prefers-color-scheme: light)')
    const onSystemChange = () => {
      if (readStoredPreference() === 'system') {
        applyThemePreference('system')
      }
    }
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onSystemChange)
      return () => media.removeEventListener('change', onSystemChange)
    }
    media.addListener(onSystemChange)
    return () => media.removeListener(onSystemChange)
  }, [])

  return (
    <AdminPrefsProvider>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-grow">{children}</div>
        <DebugSectionGate />
        <Footer />
        <ScrollToTop />
        <Telemetry />
      </div>
    </AdminPrefsProvider>
  )
}
