'use client'

import {Telemetry} from 'witold1-blog-telemetry/react'
import {useAppPath} from '../lib/useAppPath'

/** Shared GoatCounter / GA4 / Clarity (witold1-blog-telemetry). */
export default function TelemetrySlot() {
  const path = useAppPath()
  return <Telemetry path={path} />
}
