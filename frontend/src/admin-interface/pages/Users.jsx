import React, { useState } from 'react'
import axios from 'axios'
import useTokens from '../../hocks/themeToken'
import { dotUser } from '../../context/UserContext'
import { useTranslation } from 'react-i18next'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined'
import FilterListOutlinedIcon from '@mui/icons-material/FilterListOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")

export default function Users({ users, setUsers, userRole = 'manager' }) {
  const { background, border, button, text, badge, accent } = useTokens()
  const { token } = dotUser()
  const { t } = useTranslation()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [editingUser, setEditingUser] = useState(null)

  const isManager = userRole === 'manager'

  // New user form state (Manager can create admin or user accounts)
  const [newUser, setNewUser] = useState({
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    cin: '',
    password: '',
    role: 'user',
    balance: '1000.00',
  })

  const userList = users || []

  // Manager action: Suspend or Activate user account
  const handleToggleStatus = async (id, currentStatus) => {
    if (!isManager) return
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active'

    try {
      const authToken = token || localStorage.getItem('token')
      if (authToken) {
        await axios.patch(
          `${API_BASE_URL}/api/manager/users/${id}/status`,
          { status: nextStatus },
          { headers: { Authorization: `Bearer ${authToken}` } }
        )
      }
    } catch (err) {
      console.error("Error toggling user status:", err)
    }

    const updated = userList.map(u => (u.id === id ? { ...u, status: nextStatus } : u))
    setUsers ? setUsers(updated) : null
  }

  // Manager action: Delete user account
  const handleDeleteUser = async (id) => {
    if (!isManager) return
    if (!window.confirm(t('admin.users.deleteConfirm'))) return

    try {
      const authToken = token || localStorage.getItem('token')
      if (authToken) {
        await axios.delete(`${API_BASE_URL}/api/manager/users/${id}`, {
          headers: { Authorization: `Bearer ${authToken}` }
        })
      }
    } catch (err) {
      console.error("Error deleting user account:", err)
    }

    const updated = userList.filter(u => u.id !== id)
    setUsers ? setUsers(updated) : null
  }

  // Manager action: Create account (role: admin or user)
  const handleAddSubmit = async (e) => {
    e.preventDefault()
    if (!isManager) return
    if (!newUser.firstname || !newUser.lastname || !newUser.email || !newUser.password) return

    try {
      const authToken = token || localStorage.getItem('token')
      let createdUserDoc = null

      if (authToken) {
        const res = await axios.post(
          `${API_BASE_URL}/api/manager/users`,
          newUser,
          { headers: { Authorization: `Bearer ${authToken}` } }
        )
        if (res.data?.success && res.data.user) {
          createdUserDoc = res.data.user
        }
      }

      const created = createdUserDoc || {
        id: Date.now().toString(),
        name: `${newUser.firstname} ${newUser.lastname}`,
        firstname: newUser.firstname,
        lastname: newUser.lastname,
        email: newUser.email,
        phone: newUser.phone || '+216 20 000 000',
        cin: newUser.cin || '00000000',
        role: newUser.role,
        account: `ZIT-2024-${Math.floor(1000 + Math.random() * 9000)}`,
        balance: parseFloat(newUser.balance) || 1000,
        status: 'active',
        joined: new Date().toISOString().split('T')[0],
      }

      const updated = [created, ...userList]
      setUsers ? setUsers(updated) : null
      setShowAddModal(false)
      setNewUser({ firstname: '', lastname: '', email: '', phone: '', cin: '', password: '', role: 'user', balance: '1000.00' })
    } catch (err) {
      console.error("Error creating new user account:", err)
      alert(err.response?.data?.message || t('admin.users.errorCreate'))
    }
  }

  // Manager action: Open Edit user modal
  const handleOpenEdit = (userDoc) => {
    const fn = userDoc.firstname || (userDoc.name ? userDoc.name.split(' ')[0] : '')
    const ln = userDoc.lastname || (userDoc.name ? userDoc.name.split(' ').slice(1).join(' ') : '')
    setEditingUser({
      id: userDoc.id,
      firstname: fn,
      lastname: ln,
      email: userDoc.email || '',
      phone: userDoc.phone || '',
      cin: userDoc.cin || '',
      role: userDoc.role || 'user',
      balance: userDoc.balance !== undefined && userDoc.balance !== null ? String(userDoc.balance) : '1000.00',
      status: userDoc.status || 'active',
      password: '',
    })
  }

  // Manager action: Submit user edits
  const handleEditSubmit = async (e) => {
    e.preventDefault()
    if (!isManager || !editingUser) return

    try {
      const authToken = token || localStorage.getItem('token')
      let updatedUserDoc = null

      if (authToken) {
        const res = await axios.put(
          `${API_BASE_URL}/api/manager/users/${editingUser.id}`,
          editingUser,
          { headers: { Authorization: `Bearer ${authToken}` } }
        )
        if (res.data?.success && res.data.user) {
          updatedUserDoc = res.data.user
        }
      }

      const updated = userList.map(u => {
        if (u.id === editingUser.id) {
          return updatedUserDoc || {
            ...u,
            name: `${editingUser.firstname} ${editingUser.lastname}`.trim(),
            firstname: editingUser.firstname,
            lastname: editingUser.lastname,
            email: editingUser.email,
            phone: editingUser.phone,
            cin: editingUser.cin,
            role: editingUser.role,
            balance: parseFloat(editingUser.balance) || u.balance,
            status: editingUser.status,
          }
        }
        return u
      })

      setUsers ? setUsers(updated) : null
      setEditingUser(null)
    } catch (err) {
      console.error("Error updating user account:", err)
      alert(err.response?.data?.message || t('admin.users.errorUpdate'))
    }
  }

  const filteredUsers = userList.filter(u => {
    const nameStr = u.name || `${u.firstname || ''} ${u.lastname || ''}`
    const matchesSearch =
      nameStr.toLowerCase().includes(search.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.account || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.cin || '').includes(search)

    if (statusFilter === 'all') return matchesSearch
    return matchesSearch && u.status === statusFilter
  })

  const getBadgeStyle = (s) => {
    switch (s) {
      case 'active':
        return { background: badge?.success?.bg || 'rgba(16, 185, 129, 0.15)', color: badge?.success?.text || '#10b981' }
      case 'pending':
        return { background: badge?.pending?.bg || 'rgba(245, 158, 11, 0.15)', color: badge?.pending?.text || '#f59e0b' }
      case 'suspended':
        return { background: badge?.error?.bg || 'rgba(239, 68, 68, 0.15)', color: badge?.error?.text || '#ef4444' }
      default:
        return { background: background?.muted || '#f3f4f6', color: text?.muted || '#6b7280' }
    }
  }

  return (
    <div style={{ color: text?.primary || '#1f2937' }} className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 style={{ color: text?.primary || '#111827' }} className="text-2xl font-extrabold tracking-tight">{t('admin.users.title')}</h1>
            {!isManager && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 flex items-center gap-1">
                <LockOutlinedIcon style={{ fontSize: 13 }} /> {t('admin.users.readOnlyMode')}
              </span>
            )}
          </div>
          <p style={{ color: text?.muted || '#6b7280' }} className="text-sm mt-0.5">
            {isManager
              ? t('admin.users.managerDesc')
              : t('admin.users.adminDesc')}
          </p>
        </div>

        {/* Manager can create accounts */}
        {isManager && (
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              background: button?.primary || '#2e7d32',
              color: '#ffffff',
            }}
            className="px-4 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 self-start sm:self-auto"
          >
            <PersonAddOutlinedIcon style={{ fontSize: 20 }} />{t('admin.users.createAccountBtn')}</button>
        )}
      </div>

      {/* Filter & Search Bar */}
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
            placeholder={t('admin.users.searchPlaceholder')}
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
          {['all', 'active', 'pending', 'suspended'].map((st) => {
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
              >{t(`admin.users.filters.${st}`)}</button>
            )
          })}
        </div>
      </div>

      {/* Users Table */}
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
                <th className="p-4 pl-6">{t('admin.users.tableInfoRole')}</th>
                <th className="p-4">{t('admin.users.tableAccountCin')}</th>
                <th className="p-4">{t('admin.users.tableBalance')}</th>
                <th className="p-4">{t('admin.users.tableStatus')}</th>
                <th className="p-4">{t('admin.users.tableJoined')}</th>
                <th className="p-4 text-right pr-6">{t('admin.users.tableActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: border?.glass || '#f3f4f6' }}>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => {
                  const displayName = u.name || `${u.firstname || ''} ${u.lastname || ''}`.trim() || 'User'
                  const displayInitials = displayName.split(' ').map((n) => n[0]).join('').slice(0, 2)
                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-gray-50/50 dark:hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div
                            style={{
                              background: u.role === 'manager' ? '#8b5cf6' : u.role === 'admin' ? (accent?.blue || '#3b82f6') : (button?.primary || '#2e7d32'),
                              color: '#ffffff',
                            }}
                            className="w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-sm"
                          >
                            {displayInitials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span style={{ color: text?.primary || '#111827' }} className="text-sm font-semibold">
                                {displayName}
                              </span>
                              <span className="px-2 py-0.2 rounded-md text-[10px] font-extrabold uppercase bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300">
                                {t(`admin.users.roles.${u.role || 'user'}`)}
                              </span>
                            </div>
                            <div style={{ color: text?.muted || '#6b7280' }} className="text-xs">
                              {u.email} • {u.phone}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <div style={{ color: text?.primary || '#111827' }} className="text-xs font-mono font-bold">
                          {u.account}
                        </div>
                        <div style={{ color: text?.muted || '#6b7280' }} className="text-xs">
                          {t('admin.users.cinLabel')} {u.cin}
                        </div>
                      </td>

                      <td className="p-4 font-extrabold text-sm whitespace-nowrap" style={{ color: text?.primary || '#111827' }}>
                        {Number(u.balance || 0).toLocaleString('fr-TN', { minimumFractionDigits: 2 })} TND
                      </td>

                      <td className="p-4">
                        <span
                          style={getBadgeStyle(u.status)}
                          className="px-2.5 py-1 rounded-full text-xs font-bold capitalize inline-block"
                        >
                          {u.status}
                        </span>
                      </td>

                      <td className="p-4 text-xs font-medium" style={{ color: text?.muted || '#6b7280' }}>
                        {u.joined}
                      </td>

                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedUser(u)}
                            title={t('admin.users.viewDetailsTitle')}
                            style={{ color: accent?.blue || '#3b82f6' }}
                            className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                          >
                            <VisibilityOutlinedIcon style={{ fontSize: 18 }} />
                          </button>

                          {/* Manager Actions (Edit / Suspend / Delete) */}
                          {isManager && (
                            <>
                              <button
                                onClick={() => handleOpenEdit(u)}
                                title={t('admin.users.editDetailsTitle')}
                                style={{ color: button?.primary || '#2e7d32' }}
                                className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                              >
                                <EditOutlinedIcon style={{ fontSize: 18 }} />
                              </button>
                              <button
                                onClick={() => handleToggleStatus(u.id, u.status)}
                                title={u.status === 'active' ? t('admin.users.suspendAccountTitle') : t('admin.users.activateAccountTitle')}
                                style={{ color: u.status === 'active' ? '#ef4444' : '#10b981' }}
                                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                              >
                                {u.status === 'active' ? (
                                  <BlockOutlinedIcon style={{ fontSize: 18 }} />
                                ) : (
                                  <CheckCircleOutlinedIcon style={{ fontSize: 18 }} />
                                )}
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                title={t('admin.users.deleteAccountTitle')}
                                style={{ color: '#ef4444' }}
                                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              >
                                <DeleteOutlinedIcon style={{ fontSize: 18 }} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center" style={{ color: text?.muted || '#6b7280' }}>
                    {t('admin.users.noMatchingRecords')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View User Activity Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div
            style={{
              background: background?.card || '#ffffff',
              borderColor: border?.default || '#e5e7eb',
              color: text?.primary || '#111827',
            }}
            className="w-full max-w-lg rounded-2xl border p-6 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b pb-4 mb-4" style={{ borderColor: border?.default || '#e5e7eb' }}>
              <h3 className="text-lg font-bold">{t("admin.users.modalViewTitle")}</h3>
              <button onClick={() => setSelectedUser(null)} className="p-1 text-gray-500">
                <CloseOutlinedIcon style={{ fontSize: 20 }} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-zinc-800/50">
                <div
                  style={{
                    background: selectedUser.role === 'manager' ? '#8b5cf6' : selectedUser.role === 'admin' ? (accent?.blue || '#3b82f6') : (button?.primary || '#2e7d32'),
                    color: '#ffffff',
                  }}
                  className="w-12 h-12 rounded-full font-extrabold text-base flex items-center justify-center"
                >
                  {(selectedUser.name || 'User').split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <h4 className="font-bold text-base">{selectedUser.name}</h4>
                  <p style={{ color: text?.muted || '#6b7280' }}>{selectedUser.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border" style={{ borderColor: border?.default || '#e5e7eb' }}>
                  <span style={{ color: text?.muted || '#6b7280' }}>{t('admin.users.modalAccNum')}</span>
                  <div className="font-bold text-sm font-mono mt-0.5">{selectedUser.account}</div>
                </div>
                <div className="p-3 rounded-xl border" style={{ borderColor: border?.default || '#e5e7eb' }}>
                  <span style={{ color: text?.muted || '#6b7280' }}>{t('admin.users.modalNationalCin')}</span>
                  <div className="font-bold text-sm font-mono mt-0.5">{selectedUser.cin}</div>
                </div>
                <div className="p-3 rounded-xl border" style={{ borderColor: border?.default || '#e5e7eb' }}>
                  <span style={{ color: text?.muted || '#6b7280' }}>{t('admin.users.modalSystemRole')}</span>
                  <div className="font-bold text-sm capitalize mt-0.5">{selectedUser.role}</div>
                </div>
                <div className="p-3 rounded-xl border" style={{ borderColor: border?.default || '#e5e7eb' }}>
                  <span style={{ color: text?.muted || '#6b7280' }}>{t('admin.users.modalBalance')}</span>
                  <div className="font-bold text-sm text-emerald-600 mt-0.5">
                    {Number(selectedUser.balance || 0).toLocaleString('fr-TN')} TND
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t flex justify-end" style={{ borderColor: border?.default || '#e5e7eb' }}>
              <button
                onClick={() => setSelectedUser(null)}
                style={{ background: button?.primary || '#2e7d32', color: '#ffffff' }}
                className="px-5 py-2 rounded-xl text-xs font-bold"
              >{t('admin.users.modalCloseBtn')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Create Account Modal (Manager Only) */}
      {showAddModal && isManager && (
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
              <h3 className="text-lg font-bold">{t("admin.users.modalAddTitle")}</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 text-gray-500">
                <CloseOutlinedIcon style={{ fontSize: 20 }} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">{t('admin.users.firstNameLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder={t('admin.users.firstNamePlaceholder')}
                    value={newUser.firstname}
                    onChange={(e) => setNewUser({ ...newUser, firstname: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">{t('admin.users.lastNameLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder={t('admin.users.lastNamePlaceholder')}
                    value={newUser.lastname}
                    onChange={(e) => setNewUser({ ...newUser, lastname: e.target.value })}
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
                <label className="font-bold block mb-1">{t('admin.users.emailLabel')}</label>
                <input
                  type="email"
                  required
                  placeholder={t('admin.users.emailPlaceholder')}
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">{t('admin.users.passwordLabel')}</label>
                <input
                  type="password"
                  required
                  placeholder={t('admin.users.passwordPlaceholder')}
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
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
                  <label className="font-bold block mb-1">{t('admin.users.accountRoleLabel')}</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">{t('admin.users.cinNumberLabel')}</label>
                  <input
                    type="text"
                    placeholder={t('admin.users.cinPlaceholder')}
                    value={newUser.cin}
                    onChange={(e) => setNewUser({ ...newUser, cin: e.target.value })}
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
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl font-bold border hover:bg-gray-100"
                >{t('admin.users.cancelBtn')}</button>
                <button
                  type="submit"
                  style={{ background: button?.primary || '#2e7d32', color: '#ffffff' }}
                  className="px-5 py-2 rounded-xl font-bold shadow-md hover:opacity-90"
                >{t('admin.users.createBtn')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal (Manager Only) */}
      {editingUser && isManager && (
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
              <h3 className="text-lg font-bold">{t("admin.users.modalEditTitle")}</h3>
              <button onClick={() => setEditingUser(null)} className="p-1 text-gray-500">
                <CloseOutlinedIcon style={{ fontSize: 20 }} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">{t('admin.users.firstNameLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder={t('admin.users.firstNamePlaceholder')}
                    value={editingUser.firstname}
                    onChange={(e) => setEditingUser({ ...editingUser, firstname: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">{t('admin.users.lastNameLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder={t('admin.users.lastNamePlaceholder')}
                    value={editingUser.lastname}
                    onChange={(e) => setEditingUser({ ...editingUser, lastname: e.target.value })}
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
                <label className="font-bold block mb-1">{t('admin.users.emailLabel')}</label>
                <input
                  type="email"
                  required
                  placeholder={t('admin.users.emailPlaceholder')}
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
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
                  <label className="font-bold block mb-1">{t('admin.users.phoneLabel')}</label>
                  <input
                    type="text"
                    placeholder={t('admin.users.phonePlaceholder')}
                    value={editingUser.phone}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">{t('admin.users.cinNumberLabel')}</label>
                  <input
                    type="text"
                    placeholder={t('admin.users.cinPlaceholder')}
                    value={editingUser.cin}
                    onChange={(e) => setEditingUser({ ...editingUser, cin: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">{t('admin.users.accountRoleLabel')}</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">{t('admin.users.accountStatusLabel')}</label>
                  <select
                    value={editingUser.status}
                    onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value })}
                    style={{
                      background: background?.input || '#f9fafb',
                      borderColor: border?.default || '#e5e7eb',
                      color: text?.primary || '#111827',
                    }}
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Balance (TND)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="1000.00"
                  value={editingUser.balance}
                  onChange={(e) => setEditingUser({ ...editingUser, balance: e.target.value })}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">New Password (leave blank to keep unchanged)</label>
                <input
                  type="password"
                  placeholder="New password..."
                  value={editingUser.password}
                  onChange={(e) => setEditingUser({ ...editingUser, password: e.target.value })}
                  style={{
                    background: background?.input || '#f9fafb',
                    borderColor: border?.default || '#e5e7eb',
                    color: text?.primary || '#111827',
                  }}
                  className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-4 border-t flex justify-end gap-3" style={{ borderColor: border?.default || '#e5e7eb' }}>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl font-bold border hover:bg-gray-100"
                >{t('admin.users.cancelBtn')}</button>
                <button
                  type="submit"
                  style={{ background: button?.primary || '#2e7d32', color: '#ffffff' }}
                  className="px-5 py-2 rounded-xl font-bold shadow-md hover:opacity-90"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
