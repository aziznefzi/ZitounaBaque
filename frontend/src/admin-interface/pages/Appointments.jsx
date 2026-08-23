import React, { useState } from 'react'
import axios from 'axios'
import useTokens from '../../hocks/themeToken'
import { dotUser } from '../../context/UserContext'
import { useTranslation } from 'react-i18next'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")

export default function Appointments({ appointments, setAppointments, userRole = 'manager' }) {
  const { background, border, button, text, badge, accent } = useTokens()
  const { token } = dotUser()
  const { t } = useTranslation()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [assigningApt, setAssigningApt] = useState(null)
  const [agentName, setAgentName] = useState('')

  const endpointPrefix = userRole === 'manager' ? '/api/manager' : '/api/admin'

  const [newApt, setNewApt] = useState({
    client: '',
    type: 'Account Services',
    date: '',
    time: '10:00',
    branch: 'Tunis Centre',
    status: 'pending',
    agent: 'Unassigned',
  })

  const aptList = appointments || []

  // Update appointment status (Admin & Manager both have full appointment privileges)
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const authToken = token || localStorage.getItem('token')
      if (authToken) {
        await axios.put(
          `${API_BASE_URL}${endpointPrefix}/appointments/${id}`,
          { status: newStatus },
          { headers: { Authorization: `Bearer ${authToken}` } }
        )
      }
    } catch (err) {
      console.error("Error updating appointment status:", err)
    }

    const updated = aptList.map(a => a.id === id ? { ...a, status: newStatus } : a)
    setAppointments ? setAppointments(updated) : null
  }

  // Assign agent to appointment (Admin & Manager both have full appointment privileges)
  const handleAssignAgent = async (e) => {
    e.preventDefault()
    if (!assigningApt || !agentName) return

    try {
      const authToken = token || localStorage.getItem('token')
      if (authToken) {
        await axios.put(
          `${API_BASE_URL}${endpointPrefix}/appointments/${assigningApt.id}`,
          { status: 'confirmed', agent: agentName },
          { headers: { Authorization: `Bearer ${authToken}` } }
        )
      }
    } catch (err) {
      console.error("Error assigning agent to appointment:", err)
    }

    const updated = aptList.map(a => a.id === assigningApt.id ? { ...a, agent: agentName, status: 'confirmed' } : a)
    setAppointments ? setAppointments(updated) : null
    setAssigningApt(null)
    setAgentName('')
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    if (!newApt.client || !newApt.date) return

    const created = {
      id: `APT-${Math.floor(2000 + Math.random() * 8000)}`,
      ...newApt,
    }
    const updated = [created, ...aptList]
    setAppointments ? setAppointments(updated) : null
    setShowModal(false)
    setNewApt({ client: '', type: 'Account Services', date: '', time: '10:00', branch: 'Tunis Centre', status: 'pending', agent: 'Unassigned' })
  }

  const filteredApts = aptList.filter(a => {
    const matchesSearch =
      (a.client || '').toLowerCase().includes(search.toLowerCase()) ||
      (a.branch || '').toLowerCase().includes(search.toLowerCase()) ||
      (a.type || '').toLowerCase().includes(search.toLowerCase()) ||
      (a.agent || '').toLowerCase().includes(search.toLowerCase())

    if (statusFilter === 'all') return matchesSearch
    return matchesSearch && a.status === statusFilter
  })

  
  const getServiceTypeTrans = (type) => {
    const map = {
      'Account Services': 'account',
      'Loan Consultation': 'loan',
      'Investment Advisory': 'investment',
      'Document Submission': 'document',
      'General Inquiry': 'inquiry'
    }
    return map[type] ? t('admin.appointments.services.' + map[type]) : type
  }

  const getStatusBadge = (s) => {
    switch (s) {
      case 'confirmed':
        return { background: badge?.success?.bg || 'rgba(16, 185, 129, 0.15)', color: badge?.success?.text || '#10b981' }
      case 'pending':
        return { background: badge?.pending?.bg || 'rgba(245, 158, 11, 0.15)', color: badge?.pending?.text || '#f59e0b' }
      case 'cancelled':
        return { background: badge?.error?.bg || 'rgba(239, 68, 68, 0.15)', color: badge?.error?.text || '#ef4444' }
      default:
        return { background: background?.muted || '#f3f4f6', color: text?.muted || '#6b7280' }
    }
  }

  const stats = [
    { label: t('admin.appointments.statsTotal'), count: aptList.length, icon: EventOutlinedIcon, color: accent?.blue || '#3b82f6' },
    { label: t('admin.appointments.statsConfirmed'), count: aptList.filter(a => a.status === 'confirmed').length, icon: CheckCircleOutlinedIcon, color: accent?.emerald || '#10b981' },
    { label: t('admin.appointments.statsPending'), count: aptList.filter(a => a.status === 'pending').length, icon: HourglassEmptyOutlinedIcon, color: accent?.amber || '#f59e0b' },
    { label: t('admin.appointments.statsCancelled'), count: aptList.filter(a => a.status === 'cancelled').length, icon: CancelOutlinedIcon, color: accent?.red || '#ef4444' },
  ]

  return (
    <div style={{ color: text?.primary || '#1f2937' }} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 style={{ color: text?.primary || '#111827' }} className="text-2xl font-extrabold tracking-tight">{userRole === 'manager' ? t('admin.appointments.managerTitle') : t('admin.appointments.adminTitle')}</h1>
          <p style={{ color: text?.muted || '#6b7280' }} className="text-sm mt-0.5">
            {t('admin.appointments.desc', { role: userRole })}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{
            background: button?.primary || '#2e7d32',
            color: '#ffffff',
          }}
          className="px-4 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <AddOutlinedIcon style={{ fontSize: 20 }} />{t('admin.appointments.scheduleBtn')}</button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => (
          <div
            key={idx}
            style={{
              background: background?.card || '#ffffff',
              borderColor: border?.default || '#e5e7eb',
            }}
            className="p-4 rounded-2xl border shadow-sm flex items-center gap-4"
          >
            <div
              style={{ background: `${s.color}15`, color: s.color }}
              className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            >
              <s.icon style={{ fontSize: 24 }} />
            </div>
            <div>
              <div style={{ color: text?.muted || '#6b7280' }} className="text-xs font-semibold uppercase">
                {s.label}
              </div>
              <div style={{ color: text?.primary || '#111827' }} className="text-2xl font-extrabold mt-0.5">
                {s.count}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls Bar */}
      <div
        style={{
          background: background?.card || '#ffffff',
          borderColor: border?.default || '#e5e7eb',
        }}
        className="p-4 rounded-2xl border shadow-sm flex flex-col md:flex-row items-center justify-between gap-4"
      >
        <div className="relative w-full md:w-80">
          <SearchOutlinedIcon
            style={{ color: text?.muted || '#9ca3af', fontSize: 20 }}
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            placeholder={t('admin.appointments.searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              background: background?.input || '#f9fafb',
              borderColor: border?.default || '#e5e7eb',
              color: text?.primary || '#111827',
            }}
            className="w-full pl-10 pr-4 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1 bg-gray-100 dark:bg-zinc-800 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {['all', 'pending', 'confirmed', 'cancelled'].map((st) => {
            const isActive = statusFilter === st
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                style={{
                  background: isActive ? (button?.primary || '#2e7d32') : 'transparent',
                  color: isActive ? '#ffffff' : (text?.muted || '#6b7280'),
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all whitespace-nowrap"
              >{t(`admin.appointments.status.${st}`)}</button>
            )
          })}
        </div>
      </div>

      {/* Appointments Table */}
      <div
        style={{
          background: background?.card || '#ffffff',
          borderColor: border?.default || '#e5e7eb',
        }}
        className="rounded-2xl border shadow-sm overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                style={{
                  background: background?.secondary || '#f9fafb',
                  borderColor: border?.default || '#e5e7eb',
                }}
                className="border-b text-xs font-bold uppercase tracking-wider text-gray-500"
              >
                <th className="p-4 pl-6">{t('admin.appointments.tableClientService')}</th>
                <th className="p-4">{t('admin.appointments.tableDateTime')}</th>
                <th className="p-4">{t('admin.appointments.tableBranch')}</th>
                <th className="p-4">{t('admin.appointments.tableAgent')}</th>
                <th className="p-4">{t('admin.appointments.tableStatus')}</th>
                <th className="p-4 text-right pr-6">{t('admin.appointments.tableActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: border?.glass || '#f3f4f6' }}>
              {filteredApts.length > 0 ? (
                filteredApts.map((apt) => (
                  <tr
                    key={apt.id}
                    className="hover:bg-gray-50/50 dark:hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="p-4 pl-6">
                      <div style={{ color: text?.primary || '#111827' }} className="font-bold text-sm">
                        {apt.client}
                      </div>
                      <div style={{ color: accent?.blue || '#3b82f6' }} className="text-xs font-medium mt-0.5">
                        {getServiceTypeTrans(apt.type)} • <span className="font-mono text-gray-400">{apt.id}</span>
                      </div>
                    </td>

                    <td className="p-4 text-xs font-medium" style={{ color: text?.primary || '#111827' }}>
                      <div className="font-bold">{apt.date}</div>
                      <div style={{ color: text?.muted || '#6b7280' }}>{apt.time}</div>
                    </td>

                    <td className="p-4 text-xs font-semibold" style={{ color: text?.primary || '#111827' }}>
                      <span className="inline-flex items-center gap-1">
                        <LocationOnOutlinedIcon style={{ fontSize: 14, color: text?.muted || '#6b7280' }} />
                        {apt.branch}
                      </span>
                    </td>

                    <td className="p-4 text-xs font-medium" style={{ color: text?.primary || '#111827' }}>
                      <span className="inline-flex items-center gap-1">
                        <PersonOutlinedIcon style={{ fontSize: 14, color: text?.muted || '#6b7280' }} />
                        {apt.agent}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        style={getStatusBadge(apt.status)}
                        className="px-2.5 py-1 rounded-full text-xs font-bold capitalize inline-block"
                      >{t(`admin.appointments.status.${apt.status}`)}</span>
                    </td>

                    <td className="p-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {apt.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(apt.id, 'confirmed')}
                              style={{ color: '#10b981' }}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 transition-colors"
                            >{t('admin.appointments.actionConfirm')}</button>
                            <button
                              onClick={() => setAssigningApt(apt)}
                              style={{ color: accent?.blue || '#3b82f6' }}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 transition-colors"
                            >{t('admin.appointments.actionAssign')}</button>
                          </>
                        )}
                        {apt.status !== 'cancelled' && (
                          <button
                            onClick={() => handleUpdateStatus(apt.id, 'cancelled')}
                            style={{ color: '#ef4444' }}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 dark:bg-red-900/20 hover:bg-red-100 transition-colors"
                          >{t('admin.appointments.actionCancel')}</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center" style={{ color: text?.muted || '#6b7280' }}>
                    {t('admin.appointments.noAppointments')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Agent Modal */}
      {assigningApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div
            style={{
              background: background?.card || '#ffffff',
              borderColor: border?.default || '#e5e7eb',
              color: text?.primary || '#111827',
            }}
            className="w-full max-w-md rounded-2xl border p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b pb-4 mb-4" style={{ borderColor: border?.default || '#e5e7eb' }}>
              <h3 className="text-lg font-bold">{t("admin.appointments.modalAssignTitle")}</h3>
              <button onClick={() => setAssigningApt(null)} className="p-1 text-gray-500">
                <CloseOutlinedIcon style={{ fontSize: 20 }} />
              </button>
            </div>

            <form onSubmit={handleAssignAgent} className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-zinc-800">
                <div className="font-bold text-sm">{assigningApt.client}</div>
                <div style={{ color: text?.muted || '#6b7280' }}>
                  {getServiceTypeTrans(assigningApt.type)} • {assigningApt.branch} ({assigningApt.date})
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">{t('admin.appointments.selectAgentLabel')}</label>
                <select
                  required
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">{t('admin.appointments.chooseAgent')}</option>
                  <option value="Sonia Mejri">Sonia Mejri (Tunis Centre)</option>
                  <option value="Mehdi Zouari">Mehdi Zouari (Sfax Centre)</option>
                  <option value="Bilel Saidi">Bilel Saidi (La Marsa)</option>
                  <option value="Ines Ben Romdhane">Ines Ben Romdhane (Bizerte)</option>
                  <option value="Tarek Maalej">Tarek Maalej (Sousse)</option>
                </select>
              </div>

              <div className="pt-4 border-t flex justify-end gap-3" style={{ borderColor: border?.default || '#e5e7eb' }}>
                <button
                  type="button"
                  onClick={() => setAssigningApt(null)}
                  className="px-4 py-2 rounded-xl font-bold border hover:bg-gray-100"
                >{t('admin.appointments.actionCancel')}</button>
                <button
                  type="submit"
                  style={{ background: button?.primary || '#2e7d32', color: '#ffffff' }}
                  className="px-5 py-2 rounded-xl font-bold shadow-md hover:opacity-90"
                >{t('admin.appointments.confirmAssignBtn')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div
            style={{
              background: background?.card || '#ffffff',
              borderColor: border?.default || '#e5e7eb',
              color: text?.primary || '#111827',
            }}
            className="w-full max-w-md rounded-2xl border p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b pb-4 mb-4" style={{ borderColor: border?.default || '#e5e7eb' }}>
              <h3 className="text-lg font-bold">{t("admin.appointments.modalAddTitle")}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-gray-500">
                <CloseOutlinedIcon style={{ fontSize: 20 }} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold block mb-1">{t('admin.appointments.clientNameLabel')}</label>
                <input
                  type="text"
                  required
                  placeholder={t('admin.appointments.clientNamePlaceholder')}
                  value={newApt.client}
                  onChange={(e) => setNewApt({ ...newApt, client: e.target.value })}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">{t('admin.appointments.serviceTypeLabel')}</label>
                <select
                  value={newApt.type}
                  onChange={(e) => setNewApt({ ...newApt, type: e.target.value })}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Account Services">{t('admin.appointments.services.account')}</option>
                  <option value="Loan Consultation">{t('admin.appointments.services.loan')}</option>
                  <option value="Investment Advisory">{t('admin.appointments.services.investment')}</option>
                  <option value="Document Submission">{t('admin.appointments.services.document')}</option>
                  <option value="General Inquiry">{t('admin.appointments.services.inquiry')}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">{t('admin.appointments.dateLabel')}</label>
                  <input
                    type="date"
                    required
                    value={newApt.date}
                    onChange={(e) => setNewApt({ ...newApt, date: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">{t('admin.appointments.timeLabel')}</label>
                  <input
                    type="time"
                    value={newApt.time}
                    onChange={(e) => setNewApt({ ...newApt, time: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">{t('admin.appointments.branchLabel')}</label>
                <select
                  value={newApt.branch}
                  onChange={(e) => setNewApt({ ...newApt, branch: e.target.value })}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Tunis Centre">Tunis Centre</option>
                  <option value="La Marsa">La Marsa</option>
                  <option value="Sfax Centre">Sfax Centre</option>
                  <option value="Sousse">Sousse</option>
                  <option value="Bizerte">Bizerte</option>
                  <option value="Nabeul">Nabeul</option>
                </select>
              </div>

              <div className="pt-4 border-t flex justify-end gap-3" style={{ borderColor: border?.default || '#e5e7eb' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl font-bold border hover:bg-gray-100"
                >{t('admin.appointments.actionCancel')}</button>
                <button
                  type="submit"
                  style={{ background: button?.primary || '#2e7d32', color: '#ffffff' }}
                  className="px-5 py-2 rounded-xl font-bold shadow-md hover:opacity-90"
                >{t('admin.appointments.saveAptBtn')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
