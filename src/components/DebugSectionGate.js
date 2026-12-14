'use client';

import dynamic from 'next/dynamic';
import { useAdminPrefs } from './admin/AdminPrefsProvider';

const DebugSection = dynamic(() => import('./DebugSection'));

export default function DebugSectionGate() {
  const { debugPanelEnabled } = useAdminPrefs();
  if (!debugPanelEnabled) return null;
  return <DebugSection />;
}
