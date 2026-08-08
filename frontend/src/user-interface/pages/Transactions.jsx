import React, { useState } from 'react'
import useTokens from '../../hocks/themeToken'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import SearchIcon from '@mui/icons-material/Search'
import FilterListIcon from '@mui/icons-material/FilterList'

const mockTransactions = [
  { id: 'TXN-001', type: 'credit', description: 'Salary – Mars 2025', category: 'Income', amount: 3200.00, date: '2025-03-28' },
  { id: 'TXN-002', type: 'debit',  description: 'STEG – Electricity Bill', category: 'Utilities', amount: 87.50, date: '2025-03-26' },
  { id: 'TXN-003', type: 'debit',  description: 'Monoprix Tunis', category: 'Groceries', amount: 143.20, date: '2025-03-24' },
  { id: 'TXN-004', type: 'credit', description: 'Transfer from Amine', category: 'Transfer', amount: 500.00, date: '2025-03-22' },
  { id: 'TXN-005', type: 'debit',  description: 'Tunisie Telecom', category: 'Telecom', amount: 39.90, date: '2025-03-20' },
  { id: 'TXN-006', type: 'debit',  description: 'Amazon.tn – Livraison', category: 'Shopping', amount: 210.00, date: '2025-03-18' },
  { id: 'TXN-007', type: 'credit', description: 'Freelance Payment – Client B', category: 'Income', amount: 1500.00, date: '2025-03-15' },
  { id: 'TXN-008', type: 'debit',  description: 'Restaurant Le Baroque', category: 'Dining', amount: 62.50, date: '2025-03-13' },
  { id: 'TXN-009', type: 'debit',  description: 'SONEDE – Water Bill', category: 'Utilities', amount: 34.20, date: '2025-03-10' },
  { id: 'TXN-010', type: 'credit', description: 'Refund – Insurance Co.', category: 'Refund', amount: 280.00, date: '2025-03-05' },
]

const fmtTND = (n) => Math.abs(n).toLocaleString('fr-TN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Transactions() {
  const { background, border, button, text, accent } = useTokens()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const filtered = mockTransactions.filter(txn => {
    const matchSearch = txn.description.toLowerCase().includes(search.toLowerCase()) ||
      txn.category.toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      filter === 'All' ? true :
      filter === 'Credits' ? txn.type === 'credit' :
      txn.type === 'debit'
    return matchSearch && matchFilter
  })

  return (
    <div style={{ color: text.primary }} className="space-y-6 max-w-4xl">
      <div>
        <h1 style={{ color: text.primary }} className="text-3xl font-bold">Transaction History</h1>
        <p style={{ color: text.muted }} className="text-sm mt-1">All your recent account movements.</p>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Credited', value: '+' + fmtTND(mockTransactions.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0)) + ' TND', color: accent.emerald },
          { label: 'Total Debited', value: '-' + fmtTND(mockTransactions.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0)) + ' TND', color: accent.red },
          { label: 'Transactions', value: mockTransactions.length, color: button.primary },
        ].map(item => (
          <div
            key={item.label}
            style={{ background: background.card, border: `1px solid ${border.default}` }}
            className="rounded-xl p-4 text-center"
          >
            <div style={{ color: item.color }} className="text-lg font-bold">{item.value}</div>
            <div style={{ color: text.muted }} className="text-xs mt-1">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="rounded-2xl overflow-hidden">
        {/* Filters */}
        <div style={{ borderBottom: `1px solid ${border.default}` }} className="p-5 flex gap-3 flex-wrap">
          <div
            style={{ background: background.secondary, border: `1px solid ${border.default}` }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl flex-1 min-w-[180px]"
          >
            <SearchIcon style={{ color: text.muted, fontSize: 18 }} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search transactions..."
              style={{ background: 'transparent', color: text.primary, outline: 'none', width: '100%', fontSize: 14 }}
            />
          </div>
          <div
            style={{ background: background.secondary, border: `1px solid ${border.default}` }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl"
          >
            <FilterListIcon style={{ color: text.muted, fontSize: 18 }} />
            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{ background: 'transparent', color: text.primary, outline: 'none', fontSize: 14, cursor: 'pointer' }}
            >
              <option value="All">All</option>
              <option value="Credits">Credits</option>
              <option value="Debits">Debits</option>
            </select>
          </div>
        </div>

        {/* Rows */}
        <div>
          {filtered.length === 0 ? (
            <div style={{ color: text.muted }} className="text-center py-12 text-sm">
              No transactions found.
            </div>
          ) : filtered.map((txn, i) => (
            <div
              key={txn.id}
              style={{
                borderBottom: i < filtered.length - 1 ? `1px solid ${border.default}` : 'none',
              }}
              className="flex items-center justify-between px-6 py-4 hover:opacity-80 transition-opacity"
            >
              <div className="flex items-center gap-4">
                <div
                  style={{
                    background: txn.type === 'credit' ? `${accent.emerald}20` : `${accent.red}20`,
                    color: txn.type === 'credit' ? accent.emerald : accent.red,
                  }}
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                >
                  {txn.type === 'credit'
                    ? <TrendingUpIcon style={{ fontSize: 18 }} />
                    : <TrendingDownIcon style={{ fontSize: 18 }} />}
                </div>
                <div>
                  <div style={{ color: text.primary }} className="font-medium text-sm">{txn.description}</div>
                  <div style={{ color: text.muted }} className="text-xs mt-0.5">
                    {new Date(txn.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' })}
                    {' · '}
                    <span className="font-mono">{txn.id}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div style={{ color: txn.type === 'credit' ? accent.emerald : accent.red }} className="font-semibold text-sm">
                  {txn.type === 'credit' ? '+' : '-'}{fmtTND(txn.amount)} TND
                </div>
                <div
                  style={{
                    background: txn.type === 'credit' ? `${accent.emerald}20` : `${accent.red}20`,
                    color: txn.type === 'credit' ? accent.emerald : accent.red,
                  }}
                  className="text-xs mt-1 px-2 py-0.5 rounded-full inline-block"
                >
                  {txn.category}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
