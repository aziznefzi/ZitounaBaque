import React, { useEffect, useState } from 'react'
import { dotUser } from '../context/UserContext'
import { dotData } from '../context/DataContext'
import useTokens from '../hocks/themeToken'
import { useTranslation } from 'react-i18next'

// MUI Icons
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined'
import SupervisorAccountOutlinedIcon from '@mui/icons-material/SupervisorAccountOutlined'

// Page Components
import Overview from './pages/Overview'
import Users from './pages/Users'
import Appointments from './pages/Appointments'
import Branches from './pages/Branches'
import Settings from './pages/Settings'

export default function AdminInterface({ user }) {
  const { userData } = dotUser()
  const { background, border, button, text, accent } = useTokens()
  const { t } = useTranslation()
  const {
    adminUsers,
    adminAppointments,
    branches,
    setAdminUsers,
    setAdminAppointments,
    setBranches,
    fetchAdminData,
    fetchBranches,
  } = dotData()

  const [tab, setTab] = useState(() => localStorage.getItem("Overview") || "")

  useEffect(() => {
    localStorage.setItem("Overview", tab)
  }, [tab])
  
  const currentUser = user || userData || {}
  const userRole = (currentUser.role || 'manager').toLowerCase()
  const adminName = currentUser.name || `${currentUser.ferstname || currentUser.firstname || 'Portal'} ${currentUser.lastname || 'User'}`.trim()
  const initials = adminName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'AD'

  // Fetch real database records on mount & tab change
  useEffect(() => {
    fetchAdminData()
    fetchBranches()
  }, [fetchAdminData, fetchBranches])

  const navItems = [
    { id: 'Overview', label: t('admin.sidebar.overview'), icon: GridViewOutlinedIcon },
    { id: 'Users', label: userRole === 'manager' ? t('admin.sidebar.usersManager') : t('admin.sidebar.usersAdmin'), icon: PeopleOutlinedIcon },
    { id: 'Appointments', label: t('admin.sidebar.appointments'), icon: CalendarTodayOutlinedIcon },
    { id: 'Branches', label: t('admin.sidebar.branches'), icon: AccountBalanceOutlinedIcon },
    { id: 'Settings', label: t('admin.sidebar.settings'), icon: SettingsOutlinedIcon },
  ]

  const renderPage = () => {
    switch (tab) {
      case 'Overview':
        return <Overview setTab={setTab} usersData={adminUsers} appointmentsData={adminAppointments} branchesData={branches} userRole={userRole} />
      case 'Users':
        return <Users users={adminUsers} setUsers={setAdminUsers} userRole={userRole} />
      case 'Appointments':
        return <Appointments appointments={adminAppointments} setAppointments={setAdminAppointments} userRole={userRole} />
      case 'Branches':
        return <Branches branches={branches} setBranches={setBranches} userRole={userRole} />
      case 'Settings':
        return <Settings userRole={userRole} />
      default:
        return <Overview setTab={setTab} usersData={adminUsers} appointmentsData={adminAppointments} branchesData={branches} userRole={userRole} />
    }
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      {/* ── Left Navigation Sidebar ───────────────────────────────────── */}
      <aside
        style={{
          background: background?.sidebar || '#ffffff',
          borderRight: `1px solid ${border?.default || '#e5e7eb'}`,
        }}
        className="lg:w-[22%] xl:w-[20%] p-4 flex flex-col justify-between flex-shrink-0"
      >
        <div>
          {/* User Header Card */}
          <div className="flex items-center gap-3 p-3 rounded-2xl mb-4" style={{ background: background?.secondary || '#f9fafb' }}>
            <div
              style={{
                background: userRole === 'manager' ? (button?.primary || '#2e7d32') : (accent?.blue || '#3b82f6'),
                color: '#ffffff',
              }}
              className="w-11 h-11 rounded-xl font-extrabold flex items-center justify-center text-sm flex-shrink-0 shadow-md"
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <h3 style={{ color: text?.primary || '#111827' }} className="font-bold text-sm truncate">
                {adminName}
              </h3>
              <p
                style={{ color: userRole === 'manager' ? (button?.primary || '#2e7d32') : (accent?.blue || '#3b82f6') }}
                className="text-xs font-semibold flex items-center gap-1 capitalize"
              >
                {userRole === 'manager' ? (
                  <>
                    <SupervisorAccountOutlinedIcon style={{ fontSize: 15 }} /> {t('admin.sidebar.managerRole')}
                  </>
                ) : (
                  <>
                    <AdminPanelSettingsOutlinedIcon style={{ fontSize: 15 }} /> {t('admin.sidebar.adminRole')}
                  </>
                )}
              </p>
            </div>
          </div>

          <hr style={{ borderColor: border?.default || '#e5e7eb' }} className="mb-4" />

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = tab === item.id
              const Icon = item.icon

              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  style={{
                    background: isActive ? (button?.primary || '#2e7d32') : 'transparent',
                    color: isActive ? '#ffffff' : (text?.muted || '#6b7280'),
                    transition: 'all 0.2s ease',
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold hover:opacity-85 text-left"
                >
                  <Icon style={{ fontSize: 20 }} />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Portal Info Footer */}
        <div className="pt-4 mt-6 border-t" style={{ borderColor: border?.default || '#e5e7eb' }}>
          <div
            style={{
              background: `${button?.primary || '#2e7d32'}10`,
              borderColor: `${button?.primary || '#2e7d32'}25`,
            }}
            className="p-3.5 rounded-2xl border text-xs"
          >
            <div style={{ color: button?.primary || '#2e7d32' }} className="font-bold mb-0.5">
              {t('admin.sidebar.portalName')}
            </div>
            <div style={{ color: text?.muted || '#6b7280' }} className="text-[11px] capitalize">
              {t('admin.sidebar.rolePermission')} {userRole === 'manager' ? t('admin.sidebar.managerRole') : t('admin.sidebar.adminRole')}
            </div>
          </div>
        </div>
      </aside>

      {/* ── Right Content View ────────────────────────────────────────── */}
      <main
        style={{ background: background?.page || '#f3f4f6' }}
        className="flex-1 p-6 sm:p-8 min-h-screen overflow-y-auto"
      >
        {renderPage()}
      </main>
    </div>
  )
}
