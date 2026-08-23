import React from 'react'
import useTokens from '../../hocks/themeToken'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined'
import { useTranslation } from 'react-i18next'

export default function Overview({ setTab, usersData, appointmentsData, branchesData, userRole = 'manager' }) {
  const { background, border, button, text, accent, badge } = useTokens()
  const { t } = useTranslation()

  const usersList = usersData || []
  const appointmentsList = appointmentsData || []
  const branchesList = branchesData || []

  const kpis = [
    {
      title: t('admin.overview.kpiTotalClients'),
      value: usersList.length.toString(),
      trend: t('admin.overview.kpiLiveRecords'),
      color: accent?.emerald || '#10b981',
      bg: `${accent?.emerald || '#10b981'}15`,
      Icon: PeopleOutlinedIcon,
    },
    {
      title: t('admin.overview.kpiActiveAccounts'),
      value: usersList.filter(u => u.status === 'active').length.toString(),
      trend: `${usersList.length > 0 ? Math.round((usersList.filter(u => u.status === 'active').length / usersList.length) * 100) : 0}${t('admin.overview.kpiActiveRate')}`,
      color: button?.primary || '#2e7d32',
      bg: `${button?.primary || '#2e7d32'}15`,
      Icon: CheckCircleOutlinedIcon,
    },
    {
      title: t('admin.overview.kpiPendingApts'),
      value: appointmentsList.filter(a => a.status === 'pending').length.toString(),
      trend: t('admin.overview.kpiAwaitingConf'),
      color: accent?.amber || '#f59e0b',
      bg: `${accent?.amber || '#f59e0b'}15`,
      Icon: EventOutlinedIcon,
    },
    {
      title: t('admin.overview.kpiOperBranches'),
      value: branchesList.filter(b => b.status === 'operational' || b.status === 'open').length.toString(),
      trend: `${branchesList.length}${t('admin.overview.kpiTotalAgencies')}`,
      color: accent?.blue || '#3b82f6',
      bg: `${accent?.blue || '#3b82f6'}15`,
      Icon: AccountBalanceOutlinedIcon,
    },
  ]

  const recentUsers = usersList.slice(0, 5)
  const pendingApts = appointmentsList.filter(a => a.status === 'pending').slice(0, 4)

  return (
    <div style={{ color: text?.primary || '#1f2937' }} className="space-y-6">
      {/* Welcome Banner */}
      <div
        style={{
          background: background?.card || '#ffffff',
          borderColor: border?.default || '#e5e7eb',
        }}
        className="p-6 rounded-3xl border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 style={{ color: text?.primary || '#111827' }} className="text-2xl font-extrabold tracking-tight">
            {userRole === 'manager' ? t('admin.overview.titleManager') : t('admin.overview.titleAdmin')}
          </h1>
          <p style={{ color: text?.muted || '#6b7280' }} className="text-sm mt-1">
            {t('admin.overview.subtitle')}
          </p>
        </div>

        {userRole === 'manager' && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setTab('Users')}
              style={{
                background: button?.primary || '#2e7d32',
                color: '#ffffff',
              }}
              className="px-4 py-2.5 rounded-2xl text-xs font-bold shadow-md hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <PersonAddOutlinedIcon style={{ fontSize: 18 }} />
              {t('admin.overview.createAccountBtn')}
            </button>
            <button
              onClick={() => setTab('Appointments')}
              style={{
                background: background?.secondary || '#f9fafb',
                color: text?.primary || '#111827',
                borderColor: border?.default || '#e5e7eb',
              }}
              className="px-4 py-2.5 rounded-2xl text-xs font-bold border hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-2"
            >
              {t('admin.overview.reviewRequestsBtn')}
            </button>
          </div>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item, idx) => (
          <div
            key={idx}
            style={{
              background: background?.card || '#ffffff',
              borderColor: border?.default || '#e5e7eb',
            }}
            className="p-5 rounded-2xl border shadow-sm flex flex-col justify-between"
          >
            <div className="flex items-start justify-between">
              <div>
                <p style={{ color: text?.muted || '#6b7280' }} className="text-xs font-semibold uppercase tracking-wider">
                  {item.title}
                </p>
                <h3 style={{ color: text?.primary || '#111827' }} className="text-3xl font-extrabold mt-1">
                  {item.value}
                </h3>
              </div>
              <div
                style={{ background: item.bg, color: item.color }}
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              >
                <item.Icon style={{ fontSize: 22 }} />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t flex items-center gap-1 text-[11px] font-medium" style={{ borderColor: border?.glass || '#f3f4f6' }}>
              <TrendingUpIcon style={{ fontSize: 14, color: item.color }} />
              <span style={{ color: text?.muted || '#6b7280' }}>{item.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Grid Section: Recent Users & Pending Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Registered Users */}
        <div
          style={{
            background: background?.card || '#ffffff',
            borderColor: border?.default || '#e5e7eb',
          }}
          className="lg:col-span-7 rounded-2xl border shadow-sm p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 style={{ color: text?.primary || '#111827' }} className="font-bold text-base">
                  {t('admin.overview.recentAccountsTitle')}
                </h3>
                <p style={{ color: text?.muted || '#6b7280' }} className="text-xs">
                  {t('admin.overview.recentAccountsSub')}
                </p>
              </div>
              <button
                onClick={() => setTab('Users')}
                style={{ color: button?.primary || '#2e7d32' }}
                className="text-xs font-bold hover:underline flex items-center gap-1"
              >
                {t('admin.overview.viewAllBtn')} <ArrowForwardOutlinedIcon style={{ fontSize: 14 }} />
              </button>
            </div>

            <div className="divide-y" style={{ borderColor: border?.glass || '#f3f4f6' }}>
              {recentUsers.length > 0 ? (
                recentUsers.map((u) => (
                  <div key={u.id} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div
                        style={{
                          background: `${button?.primary || '#2e7d32'}20`,
                          color: button?.primary || '#2e7d32',
                        }}
                        className="w-8 h-8 rounded-full font-bold flex items-center justify-center text-xs flex-shrink-0"
                      >
                        {(u.name || 'User').split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <div style={{ color: text?.primary || '#111827' }} className="font-semibold">
                          {u.name || `${u.firstname || ''} ${u.lastname || ''}`}
                        </div>
                        <div style={{ color: text?.muted || '#6b7280' }} className="text-[11px]">
                          {u.email} • <span className="font-mono">{u.account}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        style={{
                          background: u.status === 'active' ? (badge?.success?.bg || 'rgba(16, 185, 129, 0.15)') : (badge?.pending?.bg || 'rgba(245, 158, 11, 0.15)'),
                          color: u.status === 'active' ? (badge?.success?.text || '#10b981') : (badge?.pending?.text || '#f59e0b'),
                        }}
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold capitalize"
                      >
                        {t(`admin.overview.status.${u.status}`, u.status)}
                      </span>
                      <div style={{ color: text?.muted || '#6b7280' }} className="text-[10px] mt-0.5">
                        {u.joined}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs" style={{ color: text?.muted || '#6b7280' }}>
                  {t('admin.overview.noAccounts')}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pending Appointments */}
        <div
          style={{
            background: background?.card || '#ffffff',
            borderColor: border?.default || '#e5e7eb',
          }}
          className="lg:col-span-5 rounded-2xl border shadow-sm p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 style={{ color: text?.primary || '#111827' }} className="font-bold text-base">
                  {t('admin.overview.aptsNeedingActionTitle')}
                </h3>
                <p style={{ color: text?.muted || '#6b7280' }} className="text-xs">
                  {t('admin.overview.aptsNeedingActionSub')}
                </p>
              </div>
              <button
                onClick={() => setTab('Appointments')}
                style={{ color: button?.primary || '#2e7d32' }}
                className="text-xs font-bold hover:underline flex items-center gap-1"
              >
                {t('admin.overview.manageBtn')} <ArrowForwardOutlinedIcon style={{ fontSize: 14 }} />
              </button>
            </div>

            <div className="space-y-3">
              {pendingApts.length > 0 ? (
                pendingApts.map((apt) => (
                  <div
                    key={apt.id}
                    style={{
                      background: background?.secondary || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                    }}
                    className="p-3.5 rounded-xl border text-xs flex items-center justify-between"
                  >
                    <div>
                      <div style={{ color: text?.primary || '#111827' }} className="font-bold">
                        {apt.client}
                      </div>
                      <div style={{ color: text?.muted || '#6b7280' }} className="text-[11px] mt-0.5">
                        {t(`user.appointments.types.${(apt.type || '').replace(/\s+/g, '')}`, apt.type)} • {apt.branch}
                      </div>
                      <div style={{ color: button?.primary || '#2e7d32' }} className="text-[11px] font-semibold mt-0.5">
                        {apt.date} at {apt.time}
                      </div>
                    </div>

                    <span
                      style={{
                        background: badge?.pending?.bg || 'rgba(245, 158, 11, 0.15)',
                        color: badge?.pending?.text || '#f59e0b',
                      }}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold capitalize flex-shrink-0"
                    >
                      {t('admin.overview.pendingBadge')}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-xs border rounded-xl" style={{ borderColor: border?.glass || '#f3f4f6', color: text?.muted || '#6b7280' }}>
                  <CheckCircleOutlinedIcon style={{ fontSize: 32, color: accent?.emerald || '#10b981', marginBottom: 6 }} />
                  <div className="font-semibold">{t('admin.overview.allAptsReviewed')}</div>
                  <div className="text-[11px] mt-0.5">{t('admin.overview.noPendingRequests')}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
