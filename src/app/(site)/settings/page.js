import AdminSettings from '../../../components/admin/AdminSettings'
import '../../../styles/admin.css'

export const metadata = {
  title: "Settings - Witold's Data Consulting",
  robots: {index: false, follow: false},
}

export default function SettingsPage() {
  return <AdminSettings />
}
