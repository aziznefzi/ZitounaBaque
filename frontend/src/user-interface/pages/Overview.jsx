import React from 'react'
import useTokens from '../../hocks/themeToken'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import EventIcon from '@mui/icons-material/Event'

const mockUser = {
  firstname: 'Samar',
  lastname: 'Ben Salah',
  balance: 12450.75,
  accountNumber: 'ZIT-2024-4892',
  joinDate: '2022-03-15',
}

const mockTransactions = [
  { id: 'TXN-001', type: 'credit', description: 'Salary – Mars 2025', category: 'Income', amount: 3200.00, date: '2025-03-28' },
  { id: 'TXN-002', type: 'debit',  description: 'STEG – Electricity Bill', category: 'Utilities', amount: 87.50, date: '2025-03-26' },
  { id: 'TXN-003', type: 'debit',  description: 'Monoprix Tunis', category: 'Groceries', amount: 143.20, date: '2025-03-24' },
  { id: 'TXN-004', type: 'credit', description: 'Transfer from Amine', category: 'Transfer', amount: 500.00, date: '2025-03-22' },
  { id: 'TXN-005', type: 'debit',  description: 'Tunisie Telecom', category: 'Telecom', amount: 39.90, date: '2025-03-20' },
]

const fmtTND = (n) => Math.abs(n).toLocaleString('fr-TN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Overview({ setSideStep }) {
  const { background, border, button, text, badge, accent } = useTokens()

  const kpis = [
    { label: 'Income This Month', value: '5 720,75', color: accent.emerald, dotColor: accent.emerald, Icon: TrendingUpIcon },
    { label: 'Expenses This Month', value: '2 312,50', color: accent.red, dotColor: accent.red, Icon: TrendingDownIcon },
    { label: 'Active Cards', value: '2', color: button.primary, dotColor: button.primary, Icon: CreditCardIcon },
    { label: 'Upcoming Appointments', value: '2', color: accent.amber, dotColor: accent.amber, Icon: EventIcon },
  ]

  return (
    <div style={{ color: text.primary }} className="space-y-6 max-w-5xl">
      <div>
        <h1 style={{ color: text.primary }} className="text-3xl font-bold">
          Good morning, {mockUser.firstname} 👋
        </h1>
        <p style={{ color: text.muted }} className="text-sm mt-1">
          Here's a summary of your account activity.
        </p>
      </div>

      {/* Balance Card */}
      <div
        style={{ background: `linear-gradient(135deg, ${button.primary} 0%, ${accent.emerald} 100%)`, position: 'relative', overflow: 'hidden' }}
        className="rounded-2xl p-8"
      >
        <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="dash-geo" width="70" height="70" patternUnits="userSpaceOnUse">
              <path d="M35 7L40 22H55L43 31L48 46L35 37L22 46L27 31L15 22H30Z" fill="none" stroke="white" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dash-geo)" />
        </svg>
        <div className="relative">
          <div className="text-white/65 text-xs uppercase tracking-wide mb-1 font-medium">Total Balance</div>
          <div className="text-5xl sm:text-6xl font-bold text-white mb-5">
            {fmtTND(mockUser.balance)}{' '}
            <span className="text-2xl font-normal opacity-60">TND</span>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-white/65">
            <div>Account: <span className="text-white font-mono font-medium">{mockUser.accountNumber}</span></div>
            <div>Member since: <span className="text-white">{new Date(mockUser.joinDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span></div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, color, dotColor, Icon }) => (
          <div
            key={label}
            style={{ background: background.card, border: `1px solid ${border.default}` }}
            className="rounded-xl p-5"
          >
            <div style={{ color: dotColor }} className="mb-3">
              <Icon fontSize="small" />
            </div>
            <div style={{ color }} className="text-2xl font-bold">{value}</div>
            <div style={{ color: text.muted }} className="text-xs mt-1 leading-tight">{label}</div>
          </div>
        ))}
      </div>

      {/* Recent Transactions */}
      <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 style={{ color: text.primary }} className="text-xl font-bold">Recent Transactions</h2>
          <button
            onClick={() => setSideStep && setSideStep('Transactions')}
            style={{ color: button.primary }}
            className="text-xs font-medium hover:underline"
          >
            View all →
          </button>
        </div>
        <div className="space-y-1">
          {mockTransactions.slice(0, 5).map(txn => (
            <div
              key={txn.id}
              style={{ borderBottom: `1px solid ${border.default}` }}
              className="flex items-center justify-between py-3 last:border-0"
            >
              <div className="flex items-center gap-3">
                <div
                  style={{
                    background: txn.type === 'credit' ? `${accent.emerald}20` : `${accent.red}20`,
                    color: txn.type === 'credit' ? accent.emerald : accent.red,
                  }}
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                >
                  {txn.type === 'credit'
                    ? <TrendingUpIcon style={{ fontSize: 16 }} />
                    : <TrendingDownIcon style={{ fontSize: 16 }} />}
                </div>
                <div>
                  <div style={{ color: text.primary }} className="text-sm font-medium">{txn.description}</div>
                  <div style={{ color: text.muted }} className="text-xs mt-0.5">
                    {new Date(txn.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · {txn.category}
                  </div>
                </div>
              </div>
              <div style={{ color: txn.type === 'credit' ? accent.emerald : accent.red }} className="font-semibold text-sm">
                {txn.type === 'credit' ? '+' : '-'}{fmtTND(txn.amount)} TND
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
