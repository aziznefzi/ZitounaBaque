import React, { useState } from 'react'
import useTokens from '../../hocks/themeToken'
import PhoneIcon from '@mui/icons-material/Phone'
import EmailIcon from '@mui/icons-material/Email'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined'
import { useTranslation } from 'react-i18next'

const branchData = [
  { name: 'Tunis Centre' },
  { name: 'Sfax' },
  { name: 'Sousse' },
  { name: 'Monastir' },
  { name: 'Nabeul' },
  { name: 'Bizerte' },
]

export default function Contact() {
  const { background, border, button, text, accent } = useTokens()
  const { t } = useTranslation()
  const [contactDone, setContactDone] = useState(false)
  const [contactForm, setContactForm] = useState({ branch: '', subject: '', message: '' })

  const iconMap = {
    phone: <PhoneIcon style={{ fontSize: 14 }} />,
    mail: <EmailIcon style={{ fontSize: 14 }} />,
    clock: <AccessTimeIcon style={{ fontSize: 14 }} />,
  }

  const supportInfo = [
    { label: '+216 71 100 100', icon: 'phone' },
    { label: 'contact@zitouna.tn', icon: 'mail' },
    { label: t('user.contact.hours'), icon: 'clock' },
  ]

  const topicsList = [
    { key: 'lostCard', default: 'Lost or stolen card' },
    { key: 'accountOpening', default: 'Account opening' },
    { key: 'loanEligibility', default: 'Loan eligibility' },
    { key: 'onlineBankingHelp', default: 'Online banking help' },
  ]

  return (
    <div style={{ color: text.primary }} className="space-y-6 max-w-4xl">
      <div>
        <h1 style={{ color: text.primary }} className="text-3xl font-bold">{t('user.contact.title')}</h1>
        <p style={{ color: text.muted }} className="text-sm mt-1">{t('user.contact.description')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Message Form */}
        <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="lg:col-span-3 rounded-2xl p-6">
          <h2 style={{ color: text.primary }} className="text-xl font-semibold mb-5">{t('user.contact.sendMessageTitle')}</h2>

          {contactDone ? (
            <div className="text-center py-12">
              <div
                style={{ background: `${button.primary}18`, color: button.primary }}
                className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <MarkEmailReadIcon style={{ fontSize: 28 }} />
              </div>
              <h3 style={{ color: text.primary }} className="text-xl font-bold mb-2">{t('user.contact.successTitle')}</h3>
              <p style={{ color: text.muted }} className="text-sm mb-5">{t('user.contact.successDesc')}</p>
              <button
                onClick={() => { setContactDone(false); setContactForm({ branch: '', subject: '', message: '' }) }}
                style={{ color: button.primary }}
                className="text-sm hover:underline"
              >
                {t('user.contact.sendAnotherBtn')}
              </button>
            </div>
          ) : (
            <form onSubmit={e => { e.preventDefault(); setContactDone(true) }} className="space-y-4">
              {/* Branch */}
              <div>
                <label style={{ color: text.primary }} className="block text-sm font-medium mb-1.5">{t('user.contact.branchLabel')}</label>
                <select
                  required
                  value={contactForm.branch}
                  onChange={e => setContactForm(p => ({ ...p, branch: e.target.value }))}
                  style={{ background: background.secondary, color: text.primary, border: `1px solid ${border.default}`, outline: 'none', width: '100%' }}
                  className="px-4 py-2.5 rounded-xl text-sm"
                >
                  <option value="">{t('user.contact.selectBranch')}</option>
                  {branchData.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
                </select>
              </div>

              {/* Subject */}
              <div>
                <label style={{ color: text.primary }} className="block text-sm font-medium mb-1.5">{t('user.contact.subjectLabel')}</label>
                <input
                  type="text"
                  required
                  value={contactForm.subject}
                  onChange={e => setContactForm(p => ({ ...p, subject: e.target.value }))}
                  placeholder={t('user.contact.subjectPlaceholder')}
                  style={{ background: background.secondary, color: text.primary, border: `1px solid ${border.default}`, outline: 'none', width: '100%' }}
                  className="px-4 py-2.5 rounded-xl text-sm"
                />
              </div>

              {/* Message */}
              <div>
                <label style={{ color: text.primary }} className="block text-sm font-medium mb-1.5">{t('user.contact.messageLabel')}</label>
                <textarea
                  required
                  rows={5}
                  value={contactForm.message}
                  onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))}
                  placeholder={t('user.contact.messagePlaceholder')}
                  style={{ background: background.secondary, color: text.primary, border: `1px solid ${border.default}`, outline: 'none', width: '100%', resize: 'none' }}
                  className="px-4 py-2.5 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                style={{ background: button.primary, color: '#ffffff' }}
                className="px-8 py-3 font-semibold rounded-xl hover:opacity-90 transition-opacity"
              >
                {t('user.contact.submitBtn')}
              </button>
            </form>
          )}
        </div>

        {/* Side Info */}
        <div className="lg:col-span-2 space-y-4">
          {/* Support Info */}
          <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="rounded-2xl p-5">
            <h3 style={{ color: text.muted }} className="font-semibold mb-4 text-xs uppercase tracking-widest">
              {t('user.contact.generalSupportTitle')}
            </h3>
            <div className="space-y-3">
              {supportInfo.map(item => (
                <div key={item.label} className="flex items-center gap-3">
                  <div
                    style={{ background: background.secondary, color: button.primary }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  >
                    {iconMap[item.icon]}
                  </div>
                  <span style={{ color: text.muted }} className="text-sm">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Card Block */}
          <div
            style={{ background: `${accent.red}10`, border: `1px solid ${accent.red}30` }}
            className="rounded-2xl p-5"
          >
            <div className="flex items-center gap-2 mb-2">
              <ErrorOutlineIcon style={{ color: accent.red, fontSize: 16 }} />
              <div style={{ color: accent.red }} className="text-xs font-semibold uppercase tracking-wide">
                {t('user.contact.emergencyTitle')}
              </div>
            </div>
            <div style={{ color: text.primary }} className="text-2xl font-bold">+216 71 200 200</div>
            <div style={{ color: text.muted }} className="text-xs mt-1.5">{t('user.contact.emergencyDesc')}</div>
          </div>

          {/* FAQ quick links */}
          <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="rounded-2xl p-5">
            <h3 style={{ color: text.muted }} className="font-semibold mb-3 text-xs uppercase tracking-widest">
              {t('user.contact.commonTopicsTitle')}
            </h3>
            <div className="space-y-2">
              {topicsList.map(topic => (
                <div
                  key={topic.key}
                  style={{ color: button.primary }}
                  className="text-sm cursor-pointer hover:underline"
                >
                  → {t(`user.contact.topics.${topic.key}`, topic.default)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
