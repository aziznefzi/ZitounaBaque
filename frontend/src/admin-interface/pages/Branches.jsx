import React, { useState } from 'react'
import axios from 'axios'
import useTokens from '../../hocks/themeToken'
import { dotUser } from '../../context/UserContext'
import { useTranslation } from 'react-i18next'
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")

export default function Branches({ branches, setBranches, userRole = 'manager' }) {
  const { background, border, button, text, badge, accent } = useTokens()
  const { token } = dotUser()
  const { t } = useTranslation()

  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)

  const isManager = userRole === 'manager'

  const [newBranch, setNewBranch] = useState({
    name: '',
    manager: '',
    phone: '+216 71 000 000',
    address: '',
    city: '',
    lat: 36.8002,
    lng: 10.1865,
    agents: 5,
    status: 'operational',
  })

  const branchList = branches || []

  // Manager action: Toggle branch status (operational <-> maintenance <-> closed)
  const handleToggleStatus = async (id, currentStatus) => {
    if (!isManager) return
    const nextStatus = currentStatus === 'operational' ? 'maintenance' : currentStatus === 'maintenance' ? 'closed' : 'operational'

    try {
      const authToken = token || localStorage.getItem('token')
      if (authToken && id) {
        await axios.patch(
          `${API_BASE_URL}/api/manager/branches/${id}/status`,
          { status: nextStatus },
          { headers: { Authorization: `Bearer ${authToken}` } }
        )
      }
    } catch (err) {
      console.error("Error updating branch status:", err)
    }

    const updated = branchList.map(b => (b._id === id || b.id === id ? { ...b, status: nextStatus } : b))
    setBranches ? setBranches(updated) : null
  }

  // Manager action: Delete branch
  const handleDeleteBranch = async (id) => {
    if (!isManager) return
    if (!window.confirm(t('admin.branches.deleteConfirm'))) return

    try {
      const authToken = token || localStorage.getItem('token')
      if (authToken && id) {
        await axios.delete(`${API_BASE_URL}/api/manager/branches/${id}`, {
          headers: { Authorization: `Bearer ${authToken}` }
        })
      }
    } catch (err) {
      console.error("Error deleting branch agency:", err)
    }

    const updated = branchList.filter(b => (b._id !== id && b.id !== id))
    setBranches ? setBranches(updated) : null
  }

  // Manager action: Create branch agency in MongoDB
  const handleAddSubmit = async (e) => {
    e.preventDefault()
    if (!isManager) return
    if (!newBranch.name || !newBranch.manager) return

    try {
      const authToken = token || localStorage.getItem('token')
      let createdDoc = null

      if (authToken) {
        const res = await axios.post(
          `${API_BASE_URL}/api/manager/branches`,
          newBranch,
          { headers: { Authorization: `Bearer ${authToken}` } }
        )
        if (res.data?.success && res.data.branch) {
          createdDoc = res.data.branch
        }
      }

      const created = createdDoc || {
        _id: Date.now().toString(),
        name: newBranch.name,
        manager: newBranch.manager,
        phone: newBranch.phone,
        address: newBranch.address || newBranch.name,
        city: newBranch.city || newBranch.name,
        lat: Number(newBranch.lat) || 36.8002,
        lng: Number(newBranch.lng) || 10.1865,
        agents: Number(newBranch.agents) || 5,
        appointments: 0,
        status: newBranch.status,
      }

      const updated = [created, ...branchList]
      setBranches ? setBranches(updated) : null
      setShowModal(false)
      setNewBranch({ name: '', manager: '', phone: '+216 71 000 000', address: '', city: '', lat: 36.8002, lng: 10.1865, agents: 5, status: 'operational' })
    } catch (err) {
      console.error("Error creating branch agency:", err)
      alert(err.response?.data?.message || t('admin.branches.errorCreate'))
    }
  }

  const filteredBranches = branchList.filter(b =>
    (b.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (b.manager || '').toLowerCase().includes(search.toLowerCase()) ||
    (b.city || b.address || '').toLowerCase().includes(search.toLowerCase())
  )

  const getStatusBadge = (s) => {
    switch ((s || '').toLowerCase()) {
      case 'operational':
      case 'open':
        return { background: badge?.success?.bg || 'rgba(16, 185, 129, 0.15)', color: badge?.success?.text || '#10b981' }
      case 'maintenance':
        return { background: badge?.pending?.bg || 'rgba(245, 158, 11, 0.15)', color: badge?.pending?.text || '#f59e0b' }
      case 'closed':
        return { background: badge?.error?.bg || 'rgba(239, 68, 68, 0.15)', color: badge?.error?.text || '#ef4444' }
      default:
        return { background: background?.muted || '#f3f4f6', color: text?.muted || '#6b7280' }
    }
  }

  const totalAgents = branchList.reduce((acc, b) => acc + (b.agents || 0), 0)
  const totalAppointments = branchList.reduce((acc, b) => acc + (b.appointments || 0), 0)

  return (
    <div style={{ color: text?.primary || '#1f2937' }} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 style={{ color: text?.primary || '#111827' }} className="text-2xl font-extrabold tracking-tight">{t('admin.branches.title')}</h1>
            {!isManager && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 flex items-center gap-1">
                <LockOutlinedIcon style={{ fontSize: 13 }} /> {t('admin.branches.readOnlyMode')}
              </span>
            )}
          </div>
          <p style={{ color: text?.muted || '#6b7280' }} className="text-sm mt-0.5">
            {isManager
              ? t('admin.branches.managerDesc')
              : t('admin.branches.adminDesc')}
          </p>
        </div>

        {isManager && (
          <button
            onClick={() => setShowModal(true)}
            style={{
              background: button?.primary || '#2e7d32',
              color: '#ffffff',
            }}
            className="px-4 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 self-start sm:self-auto"
          >
            <AddOutlinedIcon style={{ fontSize: 20 }} />{t('admin.branches.addBranchBtn')}</button>
        )}
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          style={{ background: background?.card || '#ffffff', borderColor: border?.default || '#e5e7eb' }}
          className="p-4 rounded-2xl border shadow-sm flex items-center gap-4"
        >
          <div
            style={{ background: `${button?.primary || '#2e7d32'}15`, color: button?.primary || '#2e7d32' }}
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          >
            <AccountBalanceOutlinedIcon style={{ fontSize: 24 }} />
          </div>
          <div>
            <div style={{ color: text?.muted || '#6b7280' }} className="text-xs font-semibold uppercase">{t('admin.branches.cardTotalAgencies')}</div>
            <div style={{ color: text?.primary || '#111827' }} className="text-2xl font-extrabold mt-0.5">{branchList.length}</div>
          </div>
        </div>

        <div
          style={{ background: background?.card || '#ffffff', borderColor: border?.default || '#e5e7eb' }}
          className="p-4 rounded-2xl border shadow-sm flex items-center gap-4"
        >
          <div
            style={{ background: `${accent?.blue || '#3b82f6'}15`, color: accent?.blue || '#3b82f6' }}
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          >
            <PeopleOutlinedIcon style={{ fontSize: 24 }} />
          </div>
          <div>
            <div style={{ color: text?.muted || '#6b7280' }} className="text-xs font-semibold uppercase">{t('admin.branches.cardActiveAgents')}</div>
            <div style={{ color: text?.primary || '#111827' }} className="text-2xl font-extrabold mt-0.5">{totalAgents}</div>
          </div>
        </div>

        <div
          style={{ background: background?.card || '#ffffff', borderColor: border?.default || '#e5e7eb' }}
          className="p-4 rounded-2xl border shadow-sm flex items-center gap-4"
        >
          <div
            style={{ background: `${accent?.emerald || '#10b981'}15`, color: accent?.emerald || '#10b981' }}
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
          >
            <EventOutlinedIcon style={{ fontSize: 24 }} />
          </div>
          <div>
            <div style={{ color: text?.muted || '#6b7280' }} className="text-xs font-semibold uppercase">{t('admin.branches.cardAppointments')}</div>
            <div style={{ color: text?.primary || '#111827' }} className="text-2xl font-extrabold mt-0.5">{totalAppointments}</div>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div
        style={{ background: background?.card || '#ffffff', borderColor: border?.default || '#e5e7eb' }}
        className="p-4 rounded-2xl border shadow-sm"
      >
        <div className="relative w-full md:w-80">
          <SearchOutlinedIcon
            style={{ color: text?.muted || '#9ca3af', fontSize: 20 }}
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            placeholder={t('admin.branches.searchPlaceholder')}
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
      </div>

      {/* Branch Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredBranches.length > 0 ? (
          filteredBranches.map((b) => {
            const bId = b._id || b.id
            return (
              <div
                key={bId || b.name}
                style={{
                  background: background?.card || '#ffffff',
                  borderColor: border?.default || '#e5e7eb',
                }}
                className="p-5 rounded-2xl border shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 style={{ color: text?.primary || '#111827' }} className="font-bold text-base flex items-center gap-1.5">
                        <LocationOnIcon style={{ fontSize: 18, color: button?.primary || '#2e7d32' }} />
                        {b.name}
                      </h3>
                      <p style={{ color: text?.muted || '#6b7280' }} className="text-xs mt-0.5">
                        {b.address || b.city || 'Agency'}
                      </p>
                    </div>
                    <span
                      style={getStatusBadge(b.status)}
                      className="px-2.5 py-1 rounded-full text-xs font-bold capitalize flex-shrink-0"
                    >
                      {t(`admin.branches.status.${b.status}`)}
                    </span>
                  </div>

                  <div className="space-y-2 pt-2 border-t text-xs" style={{ borderColor: border?.glass || '#f3f4f6' }}>
                    <div className="flex items-center gap-2" style={{ color: text?.primary || '#111827' }}>
                      <PersonOutlinedIcon style={{ fontSize: 16, color: text?.muted || '#6b7280' }} />
                      <span>{t('admin.branches.managerLabel')} <strong>{b.manager}</strong></span>
                    </div>
                    <div className="flex items-center gap-2" style={{ color: text?.primary || '#111827' }}>
                      <PhoneOutlinedIcon style={{ fontSize: 16, color: text?.muted || '#6b7280' }} />
                      <span>{t('admin.branches.phoneLabel')} <strong>{b.phone}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t flex items-center justify-between gap-2 text-xs" style={{ borderColor: border?.glass || '#f3f4f6' }}>
                  <div style={{ color: text?.muted || '#6b7280' }}>
                    <strong style={{ color: text?.primary || '#111827' }}>{b.agents || 0}</strong> Agents
                  </div>

                  {isManager && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleStatus(bId, b.status)}
                        style={{ color: accent?.blue || '#3b82f6' }}
                        className="px-2.5 py-1 rounded-lg font-bold bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 transition-colors"
                      >{t('admin.branches.changeStatusBtn')}</button>
                      <button
                        onClick={() => handleDeleteBranch(bId)}
                        style={{ color: '#ef4444' }}
                        className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title={t('admin.branches.deleteBranchTitle')}
                      >
                        <DeleteOutlinedIcon style={{ fontSize: 18 }} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })
        ) : (
          <div className="col-span-full p-12 text-center rounded-2xl border" style={{ background: background?.card || '#ffffff', borderColor: border?.default || '#e5e7eb' }}>
            <AccountBalanceOutlinedIcon style={{ fontSize: 48, color: text?.muted || '#9ca3af' }} />
            <h3 className="font-bold text-base mt-2" style={{ color: text?.primary || '#111827' }}>{t('admin.branches.noBranchesTitle')}</h3>
            <p className="text-xs mt-1" style={{ color: text?.muted || '#6b7280' }}>
              {isManager ? t('admin.branches.noBranchesManager') : t('admin.branches.noBranchesAdmin')}
            </p>
          </div>
        )}
      </div>

      {/* Add Branch Modal */}
      {showModal && isManager && (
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
              <h3 className="text-lg font-bold">{t("admin.branches.modalAddTitle")}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-gray-500">
                <CloseOutlinedIcon style={{ fontSize: 20 }} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold block mb-1">{t('admin.branches.nameLabel')}</label>
                <input
                  type="text"
                  required
                  placeholder={t('admin.branches.namePlaceholder')}
                  value={newBranch.name}
                  onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">{t('admin.branches.managerNameLabel')}</label>
                <input
                  type="text"
                  required
                  placeholder={t('admin.branches.managerPlaceholder')}
                  value={newBranch.manager}
                  onChange={(e) => setNewBranch({ ...newBranch, manager: e.target.value })}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">{t('admin.branches.phoneContactLabel')}</label>
                  <input
                    type="text"
                    value={newBranch.phone}
                    onChange={(e) => setNewBranch({ ...newBranch, phone: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">{t('admin.branches.activeAgentsLabel')}</label>
                  <input
                    type="number"
                    value={newBranch.agents}
                    onChange={(e) => setNewBranch({ ...newBranch, agents: e.target.value })}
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
                <label className="font-bold block mb-1">{t('admin.branches.fullAddressLabel')}</label>
                <input
                  type="text"
                  placeholder={t('admin.branches.addressPlaceholder')}
                  value={newBranch.address}
                  onChange={(e) => setNewBranch({ ...newBranch, address: e.target.value })}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">{t('admin.branches.latLabel')}</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newBranch.lat}
                    onChange={(e) => setNewBranch({ ...newBranch, lat: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">{t('admin.branches.lngLabel')}</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newBranch.lng}
                    onChange={(e) => setNewBranch({ ...newBranch, lng: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end gap-3" style={{ borderColor: border?.default || '#e5e7eb' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl font-bold border hover:bg-gray-100"
                >{t('admin.branches.cancelBtn')}</button>
                <button
                  type="submit"
                  style={{ background: button?.primary || '#2e7d32', color: '#ffffff' }}
                  className="px-5 py-2 rounded-xl font-bold shadow-md hover:opacity-90"
                >{t('admin.branches.saveBtn')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
