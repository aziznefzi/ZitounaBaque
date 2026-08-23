import React, { useEffect, useState } from 'react'
import axios from 'axios'
import useTokens from '../../hocks/themeToken'
import { dotUser } from '../../context/UserContext'
import { dotData } from '../../context/DataContext'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import SearchIcon from '@mui/icons-material/Search'
import FilterListIcon from '@mui/icons-material/FilterList'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import { useTranslation } from 'react-i18next'

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "")
const fmtTND = (n) => Math.abs(Number(n) || 0).toLocaleString('fr-TN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Transactions() {
  const { background, border, button, text, accent } = useTokens()
  const { token } = dotUser()
  const { transactions, fetchUserData } = dotData()
  const { t } = useTranslation()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showAddModal, setShowAddModal] = useState(false)

  const [newTxn, setNewTxn] = useState({
    type: 'debit',
    description: '',
    category: 'General',
    amount: '',
  })

  useEffect(() => {
    fetchUserData()
  }, [fetchUserData])

  const txnList = transactions || []

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    if (!newTxn.description || !newTxn.amount) return

    try {
      const authToken = token || localStorage.getItem("token")
      if (authToken) {
        await axios.post(
          `${API_BASE_URL}/api/user/transactions`,
          {
            type: newTxn.type,
            description: newTxn.description,
            category: newTxn.category || 'General',
            amount: parseFloat(newTxn.amount),
          },
          { headers: { Authorization: `Bearer ${authToken}` } }
        )
        fetchUserData()
      }
    } catch (err) {
      console.error("Error adding transaction to backend:", err)
    }

    setShowAddModal(false)
    setNewTxn({ type: 'debit', description: '', category: 'General', amount: '' })
  }

  const filtered = txnList.filter(txn => {
    const matchSearch = (txn.description || '').toLowerCase().includes(search.toLowerCase()) ||
      (txn.category || '').toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      filter === 'All' ? true :
      filter === 'Credits' ? txn.type === 'credit' :
      txn.type === 'debit'
    return matchSearch && matchFilter
  })

  const totalCredit = txnList.filter(t => t.type === 'credit').reduce((s, t) => s + (Number(t.amount) || 0), 0)
  const totalDebit = txnList.filter(t => t.type === 'debit').reduce((s, t) => s + (Number(t.amount) || 0), 0)

  const filterOptions = [
    { key: 'All', label: t('user.transactions.filterAll') },
    { key: 'Credits', label: t('user.transactions.filterCredits') },
    { key: 'Debits', label: t('user.transactions.filterDebits') }
  ]

  return (
    <div style={{ color: text.primary }} className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 style={{ color: text.primary }} className="text-3xl font-bold">{t('user.transactions.title')}</h1>
          <p style={{ color: text.muted }} className="text-sm mt-1">
            {t('user.transactions.description')}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          style={{ background: button.primary, color: '#ffffff' }}
          className="px-4 py-2.5 rounded-xl font-bold text-sm shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <AddIcon style={{ fontSize: 18 }} />
          {t('user.transactions.recordNewBtn')}
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="rounded-2xl p-4 shadow-sm">
          <div style={{ color: text.muted }} className="text-xs font-semibold uppercase">{t('user.transactions.totalTransactions')}</div>
          <div style={{ color: text.primary }} className="text-2xl font-bold mt-1">{txnList.length}</div>
        </div>

        <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="rounded-2xl p-4 shadow-sm">
          <div style={{ color: text.muted }} className="text-xs font-semibold uppercase">{t('user.transactions.totalCreditsIn')}</div>
          <div style={{ color: accent.emerald }} className="text-2xl font-bold mt-1">+{fmtTND(totalCredit)} TND</div>
        </div>

        <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="rounded-2xl p-4 shadow-sm">
          <div style={{ color: text.muted }} className="text-xs font-semibold uppercase">{t('user.transactions.totalDebitsOut')}</div>
          <div style={{ color: accent.red }} className="text-2xl font-bold mt-1">-{fmtTND(totalDebit)} TND</div>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div
        style={{ background: background.card, border: `1px solid ${border.default}` }}
        className="rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm"
      >
        <div className="relative w-full md:w-80">
          <SearchIcon style={{ color: text.muted, fontSize: 20 }} className="absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('user.transactions.searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ background: background.secondary, border: `1px solid ${border.default}`, color: text.primary }}
            className="w-full pl-10 pr-4 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1 bg-gray-100 dark:bg-zinc-800 p-1 rounded-xl w-full md:w-auto">
          {filterOptions.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                background: filter === f.key ? button.primary : 'transparent',
                color: filter === f.key ? '#ffffff' : text.muted,
              }}
              className="px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 md:flex-none text-center"
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div
        style={{ background: background.card, border: `1px solid ${border.default}` }}
        className="rounded-2xl border shadow-sm overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ background: background.secondary }} className="border-b text-xs font-bold uppercase tracking-wider text-gray-500">
                <th className="p-4 pl-6">{t('user.transactions.tableDescription')}</th>
                <th className="p-4">{t('user.transactions.tableCategory')}</th>
                <th className="p-4">{t('user.transactions.tableDate')}</th>
                <th className="p-4 text-right pr-6">{t('user.transactions.tableAmount')}</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: border.glass }}>
              {filtered.length > 0 ? (
                filtered.map((tItem) => (
                  <tr key={tItem.id || tItem._id} className="hover:bg-gray-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div
                          style={{
                            background: tItem.type === 'credit' ? `${accent.emerald}15` : `${accent.red}15`,
                            color: tItem.type === 'credit' ? accent.emerald : accent.red,
                          }}
                          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        >
                          {tItem.type === 'credit' ? <TrendingUpIcon style={{ fontSize: 20 }} /> : <TrendingDownIcon style={{ fontSize: 20 }} />}
                        </div>
                        <div>
                          <div style={{ color: text.primary }} className="font-bold text-sm">{tItem.description}</div>
                          <div style={{ color: text.muted }} className="text-xs font-mono">{tItem.id}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-xs font-medium" style={{ color: text.primary }}>
                      <span className="px-2.5 py-1 rounded-md bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 font-semibold">
                        {tItem.category}
                      </span>
                    </td>

                    <td className="p-4 text-xs font-medium" style={{ color: text.muted }}>
                      {tItem.date}
                    </td>

                    <td
                      style={{ color: tItem.type === 'credit' ? accent.emerald : accent.red }}
                      className="p-4 pr-6 text-right font-extrabold text-sm whitespace-nowrap"
                    >
                      {tItem.type === 'credit' ? '+' : '-'}{fmtTND(tItem.amount)} TND
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-8 text-center" style={{ color: text.muted }}>
                    {t('user.transactions.noTransactionsSearch')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record New Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div
            style={{ background: background.card, borderColor: border.default, color: text.primary }}
            className="w-full max-w-md rounded-2xl border p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b pb-4 mb-4" style={{ borderColor: border.default }}>
              <h3 className="text-lg font-bold">{t('user.transactions.modalTitle')}</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 text-gray-500">
                <CloseIcon style={{ fontSize: 20 }} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold block mb-1">{t('user.transactions.transactionTypeLabel')}</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewTxn({ ...newTxn, type: 'debit' })}
                    style={{
                      background: newTxn.type === 'debit' ? accent.red : background.secondary,
                      color: newTxn.type === 'debit' ? '#ffffff' : text.primary,
                    }}
                    className="py-2.5 rounded-xl font-bold text-xs transition-all border"
                  >
                    {t('user.transactions.debitBtn')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewTxn({ ...newTxn, type: 'credit' })}
                    style={{
                      background: newTxn.type === 'credit' ? accent.emerald : background.secondary,
                      color: newTxn.type === 'credit' ? '#ffffff' : text.primary,
                    }}
                    className="py-2.5 rounded-xl font-bold text-xs transition-all border"
                  >
                    {t('user.transactions.creditBtn')}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">{t('user.transactions.descriptionLabel')}</label>
                <input
                  type="text"
                  required
                  placeholder={t('user.transactions.descriptionPlaceholder')}
                  value={newTxn.description}
                  onChange={(e) => setNewTxn({ ...newTxn, description: e.target.value })}
                  style={{ background: background.secondary, borderColor: border.default, color: text.primary }}
                  className="w-full p-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">{t('user.transactions.categoryLabel')}</label>
                  <select
                    value={newTxn.category}
                    onChange={(e) => setNewTxn({ ...newTxn, category: e.target.value })}
                    style={{ background: background.secondary, borderColor: border.default, color: text.primary }}
                    className="w-full p-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Income">{t('user.transactions.catIncome')}</option>
                    <option value="Utilities">{t('user.transactions.catUtilities')}</option>
                    <option value="Groceries">{t('user.transactions.catGroceries')}</option>
                    <option value="Transfer">{t('user.transactions.catTransfer')}</option>
                    <option value="Shopping">{t('user.transactions.catShopping')}</option>
                    <option value="Telecom">{t('user.transactions.catTelecom')}</option>
                    <option value="General">{t('user.transactions.catGeneral')}</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold block mb-1">{t('user.transactions.amountLabel')}</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={newTxn.amount}
                    onChange={(e) => setNewTxn({ ...newTxn, amount: e.target.value })}
                    style={{ background: background.secondary, borderColor: border.default, color: text.primary }}
                    className="w-full p-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                  />
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end gap-3" style={{ borderColor: border.default }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl font-bold border hover:bg-gray-100 dark:hover:bg-zinc-800"
                >
                  {t('user.transactions.cancelBtn')}
                </button>
                <button
                  type="submit"
                  style={{ background: button.primary, color: '#ffffff' }}
                  className="px-5 py-2 rounded-xl font-bold shadow-md hover:opacity-90"
                >
                  {t('user.transactions.saveBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
