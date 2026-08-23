import React, { useEffect } from 'react'
import useTokens from '../../hocks/themeToken'
import { dotUser } from '../../context/UserContext'
import { dotData } from '../../context/DataContext'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import EventIcon from '@mui/icons-material/Event'
import { useTranslation } from 'react-i18next'

const fmtTND = (n) => Math.abs(Number(n) || 0).toLocaleString('fr-TN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Overview({ setSideStep }) {
  const { background, border, button, text, badge, accent } = useTokens()
  const { userData: contextUser } = dotUser()
  const { account, transactions, userAppointments, fetchUserData } = dotData()
  const { t } = useTranslation()

  useEffect(() => {
    fetchUserData()
  }, [fetchUserData])

  const firstName = contextUser?.ferstname || contextUser?.firstname || contextUser?.name || t('user.overview.valuedCustomer')
  const accountNumber = account?.accountNumber || 'ZIT-2024-XXXX'
  const balance = account?.balance ?? 0
  const incomeThisMonth = account?.incomeThisMonth ?? 0
  const expensesThisMonth = account?.expensesThisMonth ?? 0
  const activeCards = account?.activeCards ?? 0
  const upcomingCount = (userAppointments || []).filter(a => a.status !== 'cancelled').length
  const recentTxns = (transactions || []).slice(0, 5)

  return (
    <div style={{ color: text.primary }} className="space-y-6 max-w-7xl">

      {/* Welcome Card */}
      <div
        style={{
          background: background.card,
          border: `1px solid ${border.default}`,
        }}
        className="rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
      >
        <div>
          <div style={{ color: text.muted }} className="text-xs font-semibold uppercase tracking-wider">
            {t('user.overview.accountOverviewTitle')}
          </div>
          <h1 style={{ color: text.primary }} className="text-2xl font-bold mt-1">
            {t('user.overview.welcomeMessage', { firstName })}
          </h1>
          <p style={{ color: text.muted }} className="text-xs mt-0.5 font-mono">
            {t('user.overview.ribAccount')}<span style={{ color: button.primary }} className="font-bold">{accountNumber}</span>
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setSideStep && setSideStep('Transactions')}
            style={{ background: button.primary, color: '#ffffff' }}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold shadow-md hover:opacity-90 transition-opacity"
          >
            {t('user.overview.transferBtn')}
          </button>
          <button
            onClick={() => setSideStep && setSideStep('Appointments')}
            style={{ background: background.secondary, color: text.primary, border: `1px solid ${border.default}` }}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold hover:opacity-90 transition-opacity"
          >
            {t('user.overview.bookAppointmentBtn')}
          </button>
        </div>
      </div>

      {/* Total Balance Hero Card */}
      <div
        style={{
          background: `linear-gradient(135deg, ${button.primary} 0%, #15803d 100%)`,
          color: '#ffffff',
        }}
        className="rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[160px]"
      >
        <div className="flex items-start justify-between z-10">
          <div>
            <div className="text-xs font-medium text-emerald-100 uppercase tracking-widest">
              {t('user.overview.availableBalance')}
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold mt-1 tracking-tight">
              {fmtTND(balance)} <span className="text-xl font-bold opacity-90">TND</span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-white/20 backdrop-blur-md">
            {t('user.overview.savingsAccountName')}
          </span>
        </div>

        <div className="flex items-center gap-6 z-10 text-xs mt-4 pt-4 border-t border-white/20">
          <div>
            <span className="opacity-75 block text-[10px]">{t('user.overview.incomeMonth')}</span>
            <span className="font-bold text-sm text-emerald-200">+{fmtTND(incomeThisMonth)} TND</span>
          </div>
          <div>
            <span className="opacity-75 block text-[10px]">{t('user.overview.expensesMonth')}</span>
            <span className="font-bold text-sm text-rose-200">-{fmtTND(expensesThisMonth)} TND</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          style={{ background: background.card, border: `1px solid ${border.default}` }}
          className="p-4 rounded-2xl shadow-sm"
        >
          <div style={{ background: `${accent.emerald}15`, color: accent.emerald }} className="w-10 h-10 rounded-xl flex items-center justify-center mb-2">
            <TrendingUpIcon style={{ fontSize: 22 }} />
          </div>
          <div style={{ color: text.muted }} className="text-xs font-medium">{t('user.overview.incomeTitle')}</div>
          <div style={{ color: text.primary }} className="text-lg font-bold mt-0.5">+{fmtTND(incomeThisMonth)} TND</div>
        </div>

        <div
          style={{ background: background.card, border: `1px solid ${border.default}` }}
          className="p-4 rounded-2xl shadow-sm"
        >
          <div style={{ background: `${accent.red}15`, color: accent.red }} className="w-10 h-10 rounded-xl flex items-center justify-center mb-2">
            <TrendingDownIcon style={{ fontSize: 22 }} />
          </div>
          <div style={{ color: text.muted }} className="text-xs font-medium">{t('user.overview.expensesTitle')}</div>
          <div style={{ color: text.primary }} className="text-lg font-bold mt-0.5">-{fmtTND(expensesThisMonth)} TND</div>
        </div>

        <div
          style={{ background: background.card, border: `1px solid ${border.default}` }}
          className="p-4 rounded-2xl shadow-sm"
        >
          <div style={{ background: `${accent.blue}15`, color: accent.blue }} className="w-10 h-10 rounded-xl flex items-center justify-center mb-2">
            <CreditCardIcon style={{ fontSize: 22 }} />
          </div>
          <div style={{ color: text.muted }} className="text-xs font-medium">{t('user.overview.activeCardsTitle')}</div>
          <div style={{ color: text.primary }} className="text-lg font-bold mt-0.5">{t('user.overview.activeCount', { count: activeCards })}</div>
        </div>

        <div
          style={{ background: background.card, border: `1px solid ${border.default}` }}
          className="p-4 rounded-2xl shadow-sm"
        >
          <div style={{ background: `${accent.amber}15`, color: accent.amber }} className="w-10 h-10 rounded-xl flex items-center justify-center mb-2">
            <EventIcon style={{ fontSize: 22 }} />
          </div>
          <div style={{ color: text.muted }} className="text-xs font-medium">{t('user.overview.appointmentsTitle')}</div>
          <div style={{ color: text.primary }} className="text-lg font-bold mt-0.5">{t('user.overview.upcomingCountText', { count: upcomingCount })}</div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div
        style={{ background: background.card, border: `1px solid ${border.default}` }}
        className="rounded-2xl p-5 shadow-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 style={{ color: text.primary }} className="font-bold text-base">{t('user.overview.recentTransactionsTitle')}</h3>
          <button
            onClick={() => setSideStep && setSideStep('Transactions')}
            style={{ color: button.primary }}
            className="text-xs font-bold hover:underline"
          >
            {t('user.overview.viewHistoryBtn')}
          </button>
        </div>

        <div className="divide-y" style={{ borderColor: border.glass }}>
          {recentTxns.length > 0 ? (
            recentTxns.map((tItem) => (
              <div key={tItem.id || tItem._id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div style={{ color: text.primary }} className="font-semibold text-sm">
                    {tItem.description}
                  </div>
                  <div style={{ color: text.muted }} className="text-xs mt-0.5">
                    {tItem.category} • {tItem.date}
                  </div>
                </div>

                <div
                  style={{ color: tItem.type === 'credit' ? accent.emerald : accent.red }}
                  className="font-bold text-sm"
                >
                  {tItem.type === 'credit' ? '+' : '-'}{fmtTND(tItem.amount)} TND
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-xs" style={{ color: text.muted }}>
              {t('user.overview.noTransactions')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
