import React, { useEffect, useState } from 'react'
import axios from 'axios'
import useTokens from '../../hocks/themeToken'
import { dotUser } from '../../context/UserContext'
import { dotData } from '../../context/DataContext'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CloseIcon from '@mui/icons-material/Close'
import PersonIcon from '@mui/icons-material/Person'
import PhoneIcon from '@mui/icons-material/Phone'
import TunisiaMap, { getBranchStatusColor, getBranchStatusText } from './TunisiaMap'
import { useTranslation } from 'react-i18next'

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")

export const apptTypes = [
  'Account Services',
  'Loan Consultation',
  'Investment Advisory',
  'Card & Digital Services',
  'Document Submission',
  'General Inquiry',
]

export const timeSlots = [
  '08:30', '09:00', '09:30', '10:00', '10:30', '11:00',
  '11:30', '14:00', '14:30', '15:00', '15:30',
]

export default function Appointments() {
  const { background, border, button, text, accent } = useTokens()
  const { token } = dotUser()
  const { branches, userAppointments, fetchBranches, fetchUserData } = dotData()
  const { t } = useTranslation()

  const [selectedBranch, setSelectedBranch] = useState(null)
  const [apptForm, setApptForm]   = useState({ type: '', date: '', time: '', notes: '' })
  const [apptDone, setApptDone]   = useState(false)
  const [search, setSearch]       = useState('')

  useEffect(() => {
    fetchBranches()
    fetchUserData()
  }, [fetchBranches, fetchUserData, apptDone])

  const branchList = branches || []
  const upcomingAppointments = userAppointments || []

  const filteredBranches = branchList.filter(b =>
    (b.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (b.city || b.address || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedBranch) return

    try {
      const authToken = token || localStorage.getItem("token")
      if (authToken) {
        await axios.post(
          `${API_BASE_URL}/api/user/appointments`,
          {
            type: apptForm.type || 'Account Services',
            branch: selectedBranch.name,
            date: apptForm.date,
            time: apptForm.time || '10:00',
          },
          { headers: { Authorization: `Bearer ${authToken}` } }
        )
        fetchUserData()
      }
    } catch (err) {
      console.error("Error creating appointment in backend:", err)
    }

    setApptDone(true)
  }

  const handleReset = () => {
    setApptDone(false)
    setApptForm({ type: '', date: '', time: '', notes: '' })
    setSelectedBranch(null)
  }

  return (
    <div style={{ color: text.primary }} className="space-y-6 max-w-7xl">

      {/* Header */}
      <div>
        <h1 style={{ color: text.primary }} className="text-3xl font-bold">{t('user.appointments.title')}</h1>
        <p style={{ color: text.muted }} className="text-sm mt-1">
          {t('user.appointments.description')}
        </p>
      </div>

      {/* Upcoming Appointments */}
      {upcomingAppointments.length > 0 && (
        <div>
          <h2 style={{ color: text.primary }} className="text-sm font-semibold mb-3 flex items-center gap-2">
            <span style={{ background: button.primary }} className="w-2 h-2 rounded-full inline-block" />
            {t('user.appointments.upcomingTitle', { count: upcomingAppointments.length })}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {upcomingAppointments.map(apt => (
              <div
                key={apt.id || apt._id}
                style={{ background: background.card, border: `1px solid ${border.default}` }}
                className="rounded-2xl p-4 flex items-center gap-4 shadow-sm"
              >
                <div
                  style={{ background: `${button.primary}18`, color: button.primary }}
                  className="w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0"
                >
                  <div className="text-[10px] font-medium uppercase">
                    {new Date(apt.date || Date.now()).toLocaleDateString('en-GB', { month: 'short' })}
                  </div>
                  <div className="text-xl font-bold leading-none">{new Date(apt.date || Date.now()).getDate()}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div style={{ color: text.primary }} className="font-medium text-sm">
                    {t(`user.appointments.types.${(apt.type || '').replace(/\s+/g, '')}`, apt.type)}
                  </div>
                  <div style={{ color: text.muted }} className="text-xs mt-0.5">
                    <LocationOnIcon style={{ fontSize: 11 }} /> {apt.branch} ·
                    <AccessTimeIcon style={{ fontSize: 11, marginLeft: 4 }} /> {apt.time}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      background: apt.status === 'confirmed' ? `${accent.emerald}20` : `${button.primary}20`,
                      color: apt.status === 'confirmed' ? accent.emerald : button.primary,
                    }}
                    className="px-2.5 py-1 rounded-full text-xs font-medium capitalize"
                  >
                    {t(`user.appointments.status.${apt.status}`, apt.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main booking area */}
      {apptDone ? (
        /* Success Screen */
        <div
          style={{ background: background.card, border: `1px solid ${border.default}` }}
          className="rounded-2xl p-12 text-center shadow-md"
        >
          <div
            style={{ background: `${button.primary}18`, color: button.primary }}
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5"
          >
            <CheckCircleOutlineIcon style={{ fontSize: 42 }} />
          </div>
          <h3 style={{ color: text.primary }} className="text-2xl font-bold mb-2">{t('user.appointments.successTitle')}</h3>
          <p style={{ color: text.muted }} className="text-sm mb-1">
            <span style={{ color: text.primary }} className="font-semibold">{selectedBranch?.name}</span>
            {' '}{t('user.appointments.branchLabel')} {new Date(apptForm.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} {t('user.appointments.atTime')} {apptForm.time}
          </p>
          <p style={{ color: text.muted }} className="text-sm mb-1">{selectedBranch?.address}</p>
          <p style={{ color: text.muted }} className="text-sm mb-8">{t('user.appointments.confirmationMessage')}</p>
          <button
            onClick={handleReset}
            style={{ background: button.primary, color: '#ffffff' }}
            className="px-8 py-3 text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity"
          >
            {t('user.appointments.bookAnotherBtn')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

          {/* LEFT: Map + Branch List */}
          <div className="lg:col-span-7 flex flex-col gap-4">

            {/* Map card */}
            <div
              style={{ background: background.card, border: `1px solid ${border.default}` }}
              className="rounded-2xl p-4 flex flex-col gap-3 shadow-sm"
            >
              <div>
                <h2 style={{ color: text.primary }} className="text-base font-semibold">{t('user.appointments.selectBranchTitle')}</h2>
                <p style={{ color: text.muted }} className="text-xs mt-0.5">
                  {t('user.appointments.mapDescription', { count: branchList.length })}
                </p>
              </div>

              {/* Map */}
              <div style={{ height: 380 }}>
                <TunisiaMap
                  branches={filteredBranches}
                  selectedBranch={selectedBranch}
                  onSelectBranch={setSelectedBranch}
                />
              </div>

              {/* Selected branch detail card */}
              {selectedBranch ? (
                <div
                  style={{
                    background: `${getBranchStatusColor(selectedBranch.status)}12`,
                    border: `1px solid ${getBranchStatusColor(selectedBranch.status)}40`,
                    borderRadius: 14,
                    padding: '12px 16px',
                  }}
                  className="space-y-2 animate-in fade-in"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <LocationOnIcon style={{ color: getBranchStatusColor(selectedBranch.status), fontSize: 20, flexShrink: 0 }} />
                      <div className="min-w-0">
                        <div style={{ color: text.primary }} className="text-base font-bold truncate">
                          {selectedBranch.name}
                        </div>
                        <div style={{ color: text.muted }} className="text-xs truncate">
                          {selectedBranch.address}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span
                        style={{
                          background: `${getBranchStatusColor(selectedBranch.status)}25`,
                          color: getBranchStatusColor(selectedBranch.status),
                        }}
                        className="px-2.5 py-1 rounded-full text-xs font-extrabold capitalize"
                      >
                        {getBranchStatusText(selectedBranch.status, t)}
                      </span>
                      <button
                        onClick={() => setSelectedBranch(null)}
                        style={{ color: text.muted }}
                        className="p-1 hover:opacity-70"
                      >
                        <CloseIcon style={{ fontSize: 16 }} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-black/5 dark:border-white/5">
                    <div style={{ color: text.muted }} className="flex items-center gap-1.5">
                      <PersonIcon style={{ fontSize: 14 }} /> {t('user.appointments.managerLabel')} <strong style={{ color: text.primary }}>{selectedBranch.manager || t('user.appointments.defaultManager')}</strong>
                    </div>
                    <div style={{ color: text.muted }} className="flex items-center gap-1.5">
                      <PhoneIcon style={{ fontSize: 14 }} /> {t('user.appointments.phoneLabel')} <strong style={{ color: text.primary }}>{selectedBranch.phone || '+216 71 000 000'}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  style={{ border: `1px dashed ${border.default}`, borderRadius: 12, padding: '12px 14px', textAlign: 'center' }}
                >
                  <p style={{ color: text.muted }} className="text-xs">
                    {t('user.appointments.noSelectionHint')}
                  </p>
                </div>
              )}
            </div>

            {/* Branch list (search + grid) */}
            <div
              style={{ background: background.card, border: `1px solid ${border.default}` }}
              className="rounded-2xl p-4 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={t('user.appointments.searchPlaceholder')}
                  style={{
                    flex: 1,
                    background: background.secondary,
                    border: `1px solid ${border.default}`,
                    color: text.primary,
                    borderRadius: 10,
                    padding: '7px 12px',
                    fontSize: 13,
                    outline: 'none',
                  }}
                />
              </div>

              {filteredBranches.length > 0 ? (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))',
                    gap: 8,
                    maxHeight: 220,
                    overflowY: 'auto',
                  }}
                >
                  {filteredBranches.map(b => {
                    const isSelected = selectedBranch?.name === b.name || selectedBranch?._id === b._id || selectedBranch?.id === b.id
                    const statusColor = getBranchStatusColor(b.status)

                    return (
                      <button
                        key={b._id || b.id || b.name}
                        onClick={() => setSelectedBranch(b)}
                        style={{
                          background: isSelected ? (button.primary || '#2e7d32') : background.secondary,
                          color: isSelected ? '#ffffff' : text.primary,
                          border: `1px solid ${isSelected ? (button.primary || '#2e7d32') : border.default}`,
                          borderRadius: 10,
                          padding: '8px 10px',
                          fontSize: 12,
                          fontWeight: isSelected ? 700 : 500,
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'all 0.18s',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 2,
                        }}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="truncate font-bold">{b.name}</span>
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              background: statusColor,
                              display: 'inline-block',
                              flexShrink: 0,
                            }}
                          />
                        </div>
                        <span style={{ color: isSelected ? '#e5e7eb' : text.muted }} className="text-[10px] truncate">
                          {b.city || b.address}
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-gray-500">
                  {t('user.appointments.noBranches')}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Booking Form */}
          <div
            style={{ background: background.card, border: `1px solid ${border.default}` }}
            className="lg:col-span-5 rounded-2xl p-6 flex flex-col justify-between shadow-sm"
          >
            <div>
              <h2 style={{ color: text.primary }} className="text-xl font-bold mb-1">{t('user.appointments.formTitle')}</h2>
              <p style={{ color: text.muted }} className="text-xs mb-6">
                {t('user.appointments.formDescription')}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {/* Branch Selection Field */}
                <div>
                  <label className="font-bold block mb-1">{t('user.appointments.selectedAgencyLabel')}</label>
                  <div
                    style={{
                      background: background.secondary,
                      border: `1px solid ${border.default}`,
                      color: selectedBranch ? text.primary : text.muted,
                    }}
                    className="p-3 rounded-xl text-sm font-semibold flex items-center justify-between"
                  >
                    {selectedBranch ? (
                      <span className="flex items-center gap-2">
                        <LocationOnIcon style={{ color: getBranchStatusColor(selectedBranch.status), fontSize: 18 }} />
                        {selectedBranch.name} ({getBranchStatusText(selectedBranch.status, t)})
                      </span>
                    ) : (
                      <span>{t('user.appointments.selectBranchHint')}</span>
                    )}
                  </div>
                </div>

                {/* Service Type */}
                <div>
                  <label className="font-bold block mb-1">{t('user.appointments.serviceLabel')}</label>
                  <select
                    required
                    value={apptForm.type}
                    onChange={(e) => setApptForm({ ...apptForm, type: e.target.value })}
                    style={{
                      background: background.secondary,
                      border: `1px solid ${border.default}`,
                      color: text.primary,
                    }}
                    className="w-full p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">{t('user.appointments.chooseService')}</option>
                    {apptTypes.map(tType => (
                      <option key={tType} value={tType}>{t(`user.appointments.types.${tType.replace(/\s+/g, '')}`)}</option>
                    ))}
                  </select>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold block mb-1">{t('user.appointments.dateLabel')}</label>
                    <input
                      type="date"
                      required
                      value={apptForm.date}
                      onChange={(e) => setApptForm({ ...apptForm, date: e.target.value })}
                      style={{
                        background: background.secondary,
                        border: `1px solid ${border.default}`,
                        color: text.primary,
                      }}
                      className="w-full p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">{t('user.appointments.timeLabel')}</label>
                    <select
                      value={apptForm.time}
                      onChange={(e) => setApptForm({ ...apptForm, time: e.target.value })}
                      style={{
                        background: background.secondary,
                        border: `1px solid ${border.default}`,
                        color: text.primary,
                      }}
                      className="w-full p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {timeSlots.map(ts => (
                        <option key={ts} value={ts}>{ts}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Additional Notes */}
                <div>
                  <label className="font-bold block mb-1">{t('user.appointments.notesLabel')}</label>
                  <textarea
                    rows={3}
                    placeholder={t('user.appointments.notesPlaceholder')}
                    value={apptForm.notes}
                    onChange={(e) => setApptForm({ ...apptForm, notes: e.target.value })}
                    style={{
                      background: background.secondary,
                      border: `1px solid ${border.default}`,
                      color: text.primary,
                    }}
                    className="w-full p-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedBranch || (selectedBranch.status === 'closed')}
                  style={{
                    background: (!selectedBranch || selectedBranch.status === 'closed') ? '#9ca3af' : (button.primary || '#2e7d32'),
                    color: '#ffffff',
                  }}
                  className="w-full py-3.5 rounded-xl font-bold text-sm shadow-md hover:opacity-90 transition-opacity disabled:cursor-not-allowed mt-2"
                >
                  {selectedBranch?.status === 'closed' ? t('user.appointments.branchClosedBtn') : t('user.appointments.confirmBtn')}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
