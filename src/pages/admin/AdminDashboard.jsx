import { useState } from 'react'
import AdminLayout from './AdminLayout'
import AdminDashboardHome from './AdminDashboardHome'
import SurveyManager from './SurveyManager'
import EmergencySurvey from './EmergencySurvey'
import Reports from './Reports'
import Volunteers from './Volunteers'

export default function AdminDashboard() {
  const [active, setActive] = useState('dashboard')

  const pages = {
    dashboard: <AdminDashboardHome setActive={setActive} />,
    surveys: <SurveyManager />,
    emergency: <EmergencySurvey />,
    reports: <Reports />,
    volunteers: <Volunteers />,
  }

  return (
    <AdminLayout active={active} setActive={setActive}>
      {pages[active]}
    </AdminLayout>
  )
}
