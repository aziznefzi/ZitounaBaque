import React, { useState } from 'react'
import useTokens from '../../hocks/themeToken'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined'
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import { useTranslation } from 'react-i18next'

export default function Settings() {
  const { background, border, button, text, accent } = useTokens()
  const { t } = useTranslation()
  const [savedAlert, setSavedAlert] = useState(false)

  const [settings, setSettings] = useState({
    bankName: 'Banque Zitouna',
    supportEmail: 'admin@zitounabank.tn',
    requireCinVerification: true,
    autoConfirmAppointments: false,
    emailNotifications: true,
    smsAlerts: true,
    sessionTimeoutMinutes: 30,
    maintenanceMode: false,
  })

  const handleSave = (e) => {
    e.preventDefault()
    setSavedAlert(true)
    setTimeout(() => setSavedAlert(false), 3000)
  }

  return (
    <div style={{ color: text?.primary || '#1f2937' }} className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 style={{ color: text?.primary || '#111827' }} className="text-2xl font-extrabold tracking-tight">{t('admin.settings.title')}</h1>
        <p style={{ color: text?.muted || '#6b7280' }} className="text-sm mt-0.5">
          {t('admin.settings.desc')}
        </p>
      </div>

      {savedAlert && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircleOutlinedIcon style={{ fontSize: 20 }} />
          {t('admin.settings.saveSuccess')}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Bank Settings */}
        <div
          style={{
            background: background?.card || '#ffffff',
            borderColor: border?.default || '#e5e7eb',
          }}
          className="p-6 rounded-2xl border shadow-sm space-y-4"
        >
          <div className="flex items-center gap-3 border-b pb-3" style={{ borderColor: border?.default || '#e5e7eb' }}>
            <div
              style={{ background: `${button?.primary || '#2e7d32'}15`, color: button?.primary || '#2e7d32' }}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
            >
              <SettingsOutlinedIcon style={{ fontSize: 20 }} />
            </div>
            <div>
              <h2 style={{ color: text?.primary || '#111827' }} className="font-bold text-base">{t('admin.settings.genConfig')}</h2>
              <p style={{ color: text?.muted || '#6b7280' }} className="text-xs">{t('admin.settings.genConfigDesc')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-bold block mb-1">{t('admin.settings.instTitle')}</label>
              <input
                type="text"
                value={settings.bankName}
                onChange={(e) => setSettings({ ...settings, bankName: e.target.value })}
                style={{
                  background: background?.input || '#f9fafb',
                  borderColor: border?.default || '#e5e7eb',
                  color: text?.primary || '#111827',
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">{t('admin.settings.adminEmail')}</label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                style={{
                  background: background?.input || '#f9fafb',
                  borderColor: border?.default || '#e5e7eb',
                  color: text?.primary || '#111827',
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Security & Access Controls */}
        <div
          style={{
            background: background?.card || '#ffffff',
            borderColor: border?.default || '#e5e7eb',
          }}
          className="p-6 rounded-2xl border shadow-sm space-y-4"
        >
          <div className="flex items-center gap-3 border-b pb-3" style={{ borderColor: border?.default || '#e5e7eb' }}>
            <div
              style={{ background: `${accent?.emerald || '#10b981'}15`, color: accent?.emerald || '#10b981' }}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
            >
              <ShieldOutlinedIcon style={{ fontSize: 20 }} />
            </div>
            <div>
              <h2 style={{ color: text?.primary || '#111827' }} className="font-bold text-base">{t('admin.settings.security')}</h2>
              <p style={{ color: text?.muted || '#6b7280' }} className="text-xs">{t('admin.settings.securityDesc')}</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl border cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800/50" style={{ borderColor: border?.glass || '#e5e7eb' }}>
              <div>
                <div style={{ color: text?.primary || '#111827' }} className="font-bold text-sm">{t('admin.settings.cinVerify')}</div>
                <div style={{ color: text?.muted || '#6b7280' }}>{t('admin.settings.cinVerifyDesc')}</div>
              </div>
              <input
                type="checkbox"
                checked={settings.requireCinVerification}
                onChange={(e) => setSettings({ ...settings, requireCinVerification: e.target.checked })}
                className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800/50" style={{ borderColor: border?.glass || '#e5e7eb' }}>
              <div>
                <div style={{ color: text?.primary || '#111827' }} className="font-bold text-sm">{t('admin.settings.maintenance')}</div>
                <div style={{ color: text?.muted || '#6b7280' }}>{t('admin.settings.maintenanceDesc')}</div>
              </div>
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
              />
            </label>

            <div className="pt-2">
              <label className="font-bold block mb-1">{t('admin.settings.timeout')}</label>
              <input
                type="number"
                value={settings.sessionTimeoutMinutes}
                onChange={(e) => setSettings({ ...settings, sessionTimeoutMinutes: Number(e.target.value) })}
                style={{
                  background: background?.input || '#f9fafb',
                  borderColor: border?.default || '#e5e7eb',
                  color: text?.primary || '#111827',
                }}
                className="w-full sm:w-48 px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Notifications & System Alerts */}
        <div
          style={{
            background: background?.card || '#ffffff',
            borderColor: border?.default || '#e5e7eb',
          }}
          className="p-6 rounded-2xl border shadow-sm space-y-4"
        >
          <div className="flex items-center gap-3 border-b pb-3" style={{ borderColor: border?.default || '#e5e7eb' }}>
            <div
              style={{ background: `${accent?.blue || '#3b82f6'}15`, color: accent?.blue || '#3b82f6' }}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
            >
              <NotificationsNoneOutlinedIcon style={{ fontSize: 20 }} />
            </div>
            <div>
              <h2 style={{ color: text?.primary || '#111827' }} className="font-bold text-base">{t('admin.settings.notifications')}</h2>
              <p style={{ color: text?.muted || '#6b7280' }} className="text-xs">{t('admin.settings.notificationsDesc')}</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl border cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800/50" style={{ borderColor: border?.glass || '#e5e7eb' }}>
              <div>
                <div style={{ color: text?.primary || '#111827' }} className="font-bold text-sm">{t('admin.settings.emailNotif')}</div>
                <div style={{ color: text?.muted || '#6b7280' }}>{t('admin.settings.emailNotifDesc')}</div>
              </div>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800/50" style={{ borderColor: border?.glass || '#e5e7eb' }}>
              <div>
                <div style={{ color: text?.primary || '#111827' }} className="font-bold text-sm">{t('admin.settings.smsAlerts')}</div>
                <div style={{ color: text?.muted || '#6b7280' }}>{t('admin.settings.smsAlertsDesc')}</div>
              </div>
              <input
                type="checkbox"
                checked={settings.smsAlerts}
                onChange={(e) => setSettings({ ...settings, smsAlerts: e.target.checked })}
                className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            style={{ background: button?.primary || '#2e7d32', color: '#ffffff' }}
            className="px-6 py-3 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-opacity"
          >{t('admin.settings.saveBtn')}</button>
        </div>
      </form>
    </div>
  )
}
