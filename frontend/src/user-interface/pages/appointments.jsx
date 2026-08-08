import React, { useState } from 'react'
import useTokens from '../../hocks/themeToken'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CloseIcon from '@mui/icons-material/Close'
import TunisiaMap from './TunisiaMap'
import { zitounaBranches, apptTypes, timeSlots } from './appointmentData'

const upcomingAppointments = [
  { id: 'APT-001', type: 'Loan Application', branch: 'Tunis Centre', date: '2025-04-05', time: '10:00', status: 'confirmed' },
  { id: 'APT-002', type: 'Card Services',    branch: 'Sfax Centre',  date: '2025-04-12', time: '14:30', status: 'pending' },
]

export default function Appointments() {
  const { background, border, button, text, accent } = useTokens()
  const [selectedBranch, setSelectedBranch] = useState(null)
  const [apptForm, setApptForm]   = useState({ type: '', date: '', time: '', notes: '' })
  const [apptDone, setApptDone]   = useState(false)
  const [search, setSearch]       = useState('')

  const filteredBranches = zitounaBranches.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.city.toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!selectedBranch) return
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
        <h1 style={{ color: text.primary }} className="text-3xl font-bold">Book an Appointment</h1>
        <p style={{ color: text.muted }} className="text-sm mt-1">
          Choose a Zitouna Bank branch on the map and fill in your appointment details.
        </p>
      </div>

      {/* Upcoming Appointments */}
      {upcomingAppointments.length > 0 && (
        <div>
          <h2 style={{ color: text.primary }} className="text-sm font-semibold mb-3 flex items-center gap-2">
            <span style={{ background: button.primary }} className="w-2 h-2 rounded-full inline-block" />
            Upcoming Appointments
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {upcomingAppointments.map(apt => (
              <div
                key={apt.id}
                style={{ background: background.card, border: `1px solid ${border.default}` }}
                className="rounded-2xl p-4 flex items-center gap-4"
              >
                <div
                  style={{ background: `${button.primary}18`, color: button.primary }}
                  className="w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0"
                >
                  <div className="text-[10px] font-medium uppercase">
                    {new Date(apt.date).toLocaleDateString('en-GB', { month: 'short' })}
                  </div>
                  <div className="text-xl font-bold leading-none">{new Date(apt.date).getDate()}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div style={{ color: text.primary }} className="font-medium text-sm">{apt.type}</div>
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
                    className="px-2.5 py-1 rounded-full text-xs font-medium"
                  >
                    {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                  </span>
                  <button style={{ color: accent.red }} className="text-xs hover:underline">Cancel</button>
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
          className="rounded-2xl p-12 text-center"
        >
          <div
            style={{ background: `${button.primary}18`, color: button.primary }}
            className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5"
          >
            <CheckCircleOutlineIcon style={{ fontSize: 42 }} />
          </div>
          <h3 style={{ color: text.primary }} className="text-2xl font-bold mb-2">Appointment Requested!</h3>
          <p style={{ color: text.muted }} className="text-sm mb-1">
            <span style={{ color: text.primary }} className="font-semibold">{selectedBranch?.name}</span>
            {' '}branch — {new Date(apptForm.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at {apptForm.time}
          </p>
          <p style={{ color: text.muted }} className="text-sm mb-1">{selectedBranch?.address}</p>
          <p style={{ color: text.muted }} className="text-sm mb-8">We will confirm by SMS and email within 24 hours.</p>
          <button
            onClick={handleReset}
            style={{ background: button.primary, color: '#ffffff' }}
            className="px-8 py-3 text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity"
          >
            Book Another Appointment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

          {/* LEFT: Map + Branch List */}
          <div className="lg:col-span-7 flex flex-col gap-4">

            {/* Map card */}
            <div
              style={{ background: background.card, border: `1px solid ${border.default}` }}
              className="rounded-2xl p-4 flex flex-col gap-3"
            >
              <div>
                <h2 style={{ color: text.primary }} className="text-base font-semibold">Select a Branch</h2>
                <p style={{ color: text.muted }} className="text-xs mt-0.5">
                  Click any marker on the map · {zitounaBranches.length} branches nationwide
                </p>
              </div>

              {/* Map */}
              <div style={{ height: 360 }}>
                <TunisiaMap
                  branches={filteredBranches}
                  selectedBranch={selectedBranch}
                  onSelectBranch={setSelectedBranch}
                />
              </div>

              {/* Selected branch chip */}
              {selectedBranch ? (
                <div
                  style={{
                    background: `${button.primary}12`,
                    border: `1px solid ${button.primary}40`,
                    borderRadius: 12,
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <LocationOnIcon style={{ color: button.primary, fontSize: 18, flexShrink: 0 }} />
                    <div className="min-w-0">
                      <div style={{ color: text.primary }} className="text-sm font-semibold truncate">{selectedBranch.name}</div>
                      <div style={{ color: text.muted }} className="text-xs truncate">{selectedBranch.address} · {selectedBranch.hours}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedBranch(null)}
                    style={{ color: text.muted, flexShrink: 0 }}
                    className="hover:opacity-70"
                  >
                    <CloseIcon style={{ fontSize: 16 }} />
                  </button>
                </div>
              ) : (
                <div
                  style={{ border: `1px dashed ${border.default}`, borderRadius: 12, padding: '10px 14px', textAlign: 'center' }}
                >
                  <p style={{ color: text.muted }} className="text-xs">Click a marker on the map to select a branch</p>
                </div>
              )}
            </div>

            {/* Branch list (search + grid) */}
            <div
              style={{ background: background.card, border: `1px solid ${border.default}` }}
              className="rounded-2xl p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by branch name or city..."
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
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))',
                  gap: 8,
                  maxHeight: 200,
                  overflowY: 'auto',
                }}
              >
                {filteredBranches.map(b => {
                  const isSelected = selectedBranch?.id === b.id
                  return (
                    <button
                      key={b.id}
                      onClick={() => setSelectedBranch(b)}
                      style={{
                        background: isSelected ? button.primary : background.secondary,
                        color: isSelected ? '#ffffff' : text.muted,
                        border: `1px solid ${isSelected ? button.primary : border.default}`,
                        borderRadius: 10,
                        padding: '7px 10px',
                        fontSize: 12,
                        fontWeight: isSelected ? 700 : 500,
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.18s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <LocationOnIcon style={{ fontSize: 12, flexShrink: 0 }} />
                      <span className="truncate">{b.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Booking Form */}
          <div
            style={{ background: background.card, border: `1px solid ${border.default}` }}
            className="lg:col-span-5 rounded-2xl p-6 flex flex-col"
          >
            <h2 style={{ color: text.primary }} className="text-lg font-semibold mb-5">Appointment Details</h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">

              {/* Selected branch (read-only) */}
              <div>
                <label style={{ color: text.primary }} className="block text-sm font-medium mb-1.5">
                  Selected Branch
                </label>
                <div
                  style={{
                    border: `1px solid ${selectedBranch ? button.primary + '80' : border.default}`,
                    background: selectedBranch ? `${button.primary}08` : background.secondary,
                    color: selectedBranch ? text.primary : text.muted,
                    borderRadius: 12,
                    padding: '10px 14px',
                    fontSize: 13,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <LocationOnIcon style={{ fontSize: 16, color: selectedBranch ? button.primary : text.muted }} />
                  {selectedBranch?.name || 'Select a branch from the map or list'}
                </div>
              </div>

              {/* Appointment type */}
              <div>
                <label style={{ color: text.primary }} className="block text-sm font-medium mb-1.5">
                  Appointment Type
                </label>
                <select
                  required
                  value={apptForm.type}
                  onChange={e => setApptForm(p => ({ ...p, type: e.target.value }))}
                  style={{
                    background: background.secondary,
                    color: apptForm.type ? text.primary : text.muted,
                    border: `1px solid ${border.default}`,
                    borderRadius: 12,
                    padding: '10px 14px',
                    fontSize: 13,
                    outline: 'none',
                    width: '100%',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">Select type...</option>
                  {apptTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label style={{ color: text.primary }} className="block text-sm font-medium mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={apptForm.date}
                    onChange={e => setApptForm(p => ({ ...p, date: e.target.value }))}
                    style={{
                      background: background.secondary,
                      color: text.primary,
                      border: `1px solid ${border.default}`,
                      borderRadius: 12,
                      padding: '10px 12px',
                      fontSize: 13,
                      outline: 'none',
                      width: '100%',
                    }}
                  />
                </div>
                <div>
                  <label style={{ color: text.primary }} className="block text-sm font-medium mb-1.5">
                    Preferred Time
                  </label>
                  <select
                    required
                    value={apptForm.time}
                    onChange={e => setApptForm(p => ({ ...p, time: e.target.value }))}
                    style={{
                      background: background.secondary,
                      color: apptForm.time ? text.primary : text.muted,
                      border: `1px solid ${border.default}`,
                      borderRadius: 12,
                      padding: '10px 12px',
                      fontSize: 13,
                      outline: 'none',
                      width: '100%',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="">Select...</option>
                    {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label style={{ color: text.primary }} className="block text-sm font-medium mb-1.5">
                  Additional Notes
                </label>
                <textarea
                  rows={4}
                  value={apptForm.notes}
                  onChange={e => setApptForm(p => ({ ...p, notes: e.target.value }))}
                  placeholder="Any specific documents or requests..."
                  style={{
                    background: background.secondary,
                    color: text.primary,
                    border: `1px solid ${border.default}`,
                    borderRadius: 12,
                    padding: '10px 14px',
                    fontSize: 13,
                    outline: 'none',
                    width: '100%',
                    resize: 'none',
                  }}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={!selectedBranch}
                style={{
                  marginTop: 'auto',
                  background: selectedBranch ? button.primary : border.default,
                  color: '#ffffff',
                  opacity: selectedBranch ? 1 : 0.55,
                  cursor: selectedBranch ? 'pointer' : 'not-allowed',
                  border: 'none',
                  borderRadius: 14,
                  padding: '13px 20px',
                  fontSize: 14,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  transition: 'all 0.2s',
                  width: '100%',
                }}
              >
                <CalendarMonthIcon style={{ fontSize: 18 }} />
                {selectedBranch
                  ? `Confirm — ${selectedBranch.name}`
                  : 'Select a Branch First'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
