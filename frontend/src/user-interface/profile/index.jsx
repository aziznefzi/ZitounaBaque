import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { dotUser } from '../../context/UserContext'
import { dotTheme } from '../../context/ThemeContext'
import useTokens from '../../hocks/themeToken'

import { useTranslation } from 'react-i18next'

// MUI Icons
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined'
import PersonIcon from '@mui/icons-material/Person'
import EmailIcon from '@mui/icons-material/Email'
import PhoneIcon from '@mui/icons-material/Phone'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import CommentOutlinedIcon from '@mui/icons-material/CommentOutlined'
import LanguageIcon from '@mui/icons-material/Language'

export default function Profile() {
  const { t, i18n } = useTranslation()
  const { userData, updateProfileName, updateProfileContact, updateProfilePassword, submitSupportTicket } = dotUser()
  const { mode, setMode } = dotTheme()
  const { background, border, button, text, badge, accent } = useTokens()
  const navigate = useNavigate()

  // Tab State: Persist active tab in sessionStorage to prevent kicking user back to Overview
  const [activeTab, setActiveTab] = useState(() => {
    return sessionStorage.getItem('profileActiveTab') || 'Overview'
  })

  // Form States
  const [nameForm, setNameForm] = useState({ firstname: '', lastname: '', currentPassword: '' })
  const [contactForm, setContactForm] = useState({ email: '', phone: '', currentPassword: '' })
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
  const [supportForm, setSupportForm] = useState({ subject: '', message: '' })

  // Status indicators per form
  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [isSubmittedSuccessfully, setIsSubmittedSuccessfully] = useState(false)
  const [errorField, setErrorField] = useState('')

  // Prefill initial details from userData context
  useEffect(() => {
    if (userData) {
      setNameForm(prev => ({
        ...prev,
        firstname: userData.firstname || userData.firstName || '',
        lastname: userData.lastname || '',
      }))
      setContactForm(prev => ({
        ...prev,
        email: userData.email || '',
        phone: userData.phone || '',
      }))
    }
  }, [userData])

  // Clear messages on tab change & persist tab selection
  const handleTabChange = (tabName) => {
    setActiveTab(tabName)
    sessionStorage.setItem('profileActiveTab', tabName)
    setSuccessMsg('')
    setErrorMsg('')
    setIsSubmittedSuccessfully(false)
    setErrorField('')
    // Clear passwords
    setNameForm(prev => ({ ...prev, currentPassword: '' }))
    setContactForm(prev => ({ ...prev, currentPassword: '' }))
    setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
    setSupportForm({ subject: '', message: '' })
  }

  // Toggles the Global Theme Mode
  const toggleTheme = () => {
    setMode(prev => (prev === 'light' ? 'dark' : 'light'))
  }

  // Robust error message extraction from Axios errors or API responses
  const extractErrorMessage = (errOrRes) => {
    if (!errOrRes) return 'An unexpected error occurred. Please try again.'
    
    // Direct string
    if (typeof errOrRes === 'string' && errOrRes.trim()) return errOrRes

    // Object with message property (direct API payload or error object)
    if (errOrRes.message && typeof errOrRes.message === 'string' && errOrRes.success === false) {
      return errOrRes.message
    }

    // Axios error response payload
    const resData = errOrRes.response?.data
    if (resData) {
      if (typeof resData === 'string' && resData.trim()) return resData
      if (resData.message && typeof resData.message === 'string') return resData.message
      if (resData.error && typeof resData.error === 'string') return resData.error
      if (Array.isArray(resData.errors) && resData.errors.length > 0) {
        const firstErr = resData.errors[0]
        return typeof firstErr === 'string' ? firstErr : firstErr.msg || firstErr.message || JSON.stringify(firstErr)
      }
    }

    // Generic Axios message or Error instance
    if (errOrRes.message && typeof errOrRes.message === 'string') {
      if (errOrRes.message.includes('Network Error')) return 'Network error. Please check your internet connection or server status.'
      if (errOrRes.message.includes('timeout')) return 'Connection timeout. The server took too long to respond.'
      return errOrRes.message
    }

    return 'An unexpected error occurred. Please try again.'
  }

  // Smart field determination with fallback by active tab
  const determineErrorField = (msg, tab) => {
    const lower = String(msg || '').toLowerCase()

    if (
      lower.includes('current password') ||
      lower.includes('old password') ||
      lower.includes('incorrect password') ||
      lower.includes('wrong password') ||
      lower.includes('password is required') ||
      lower.includes('invalid credentials') ||
      lower.includes('credential')
    ) {
      return 'currentPassword'
    }

    if (lower.includes('confirm') || lower.includes('match')) {
      return 'confirmNewPassword'
    }

    if (
      lower.includes('new password') ||
      lower.includes('password must') ||
      lower.includes('complexity') ||
      lower.includes('uppercase') ||
      lower.includes('lowercase') ||
      lower.includes('character') ||
      lower.includes('8 characters')
    ) {
      return 'newPassword'
    }

    if (lower.includes('email') || lower.includes('e-mail') || lower.includes('mail')) {
      return 'email'
    }

    if (lower.includes('phone') || lower.includes('mobile') || lower.includes('number')) {
      return 'phone'
    }

    if (lower.includes('first name') || lower.includes('firstname')) {
      return 'firstname'
    }
    if (lower.includes('last name') || lower.includes('lastname')) {
      return 'lastname'
    }

    if (lower.includes('subject')) return 'subject'
    if (lower.includes('message')) return 'message'

    if (lower.includes('no changes')) return ''

    // Smart Fallbacks per Tab
    if (tab === 'Change Name') return 'currentPassword'
    if (tab === 'Change Contacts') return 'currentPassword'
    if (tab === 'Change Password') return 'currentPassword'
    if (tab === 'Contact Support') return 'subject'

    return ''
  }

  // Unified Error Dispatcher
  const triggerError = (errOrRes, tabName, specificField = '') => {
    const msg = extractErrorMessage(errOrRes)
    const field = specificField || determineErrorField(msg, tabName)
    setErrorMsg(msg)
    setErrorField(field)
    setIsSubmittedSuccessfully(false)
  }

  // Handle name update submission
  const handleNameSubmit = async (e) => {
    e.preventDefault()
    if (!nameForm.firstname.trim()) {
      triggerError('First name cannot be empty.', 'Change Name', 'firstname')
      return
    }
    if (!nameForm.lastname.trim()) {
      triggerError('Last name cannot be empty.', 'Change Name', 'lastname')
      return
    }
    if (!nameForm.currentPassword) {
      triggerError('Current password is required to save changes.', 'Change Name', 'currentPassword')
      return
    }

    if (
      userData &&
      nameForm.firstname.trim() === (userData.firstname || userData.firstName || '') &&
      nameForm.lastname.trim() === (userData.lastname || '')
    ) {
      triggerError('No changes were made to your first or last name.', 'Change Name', '')
      return
    }

    setLoading(true)
    setSuccessMsg('')
    setErrorMsg('')
    setErrorField('')

    try {
      const response = await updateProfileName({
        currentPassword: nameForm.currentPassword,
        firstname: nameForm.firstname.trim(),
        lastname: nameForm.lastname.trim(),
      })

      if (response && response.success) {
        setSuccessMsg(response.message || 'Name updated successfully!')
        setNameForm(prev => ({ ...prev, currentPassword: '' }))
        setIsSubmittedSuccessfully(true)
        setTimeout(() => {
          navigate('/UserIterfase')
        }, 3000)
      } else {
        triggerError(response, 'Change Name')
      }
    } catch (err) {
      triggerError(err, 'Change Name')
    } finally {
      setLoading(false)
    }
  }

  // Handle contact update submission
  const handleContactSubmit = async (e) => {
    e.preventDefault()
    if (!contactForm.email.trim()) {
      triggerError('Email address is required.', 'Change Contacts', 'email')
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(contactForm.email.trim())) {
      triggerError('Invalid email format.', 'Change Contacts', 'email')
      return
    }
    if (!contactForm.phone.trim()) {
      triggerError('Phone number is required.', 'Change Contacts', 'phone')
      return
    }
    if (!contactForm.currentPassword) {
      triggerError('Current password is required to save changes.', 'Change Contacts', 'currentPassword')
      return
    }

    if (
      userData &&
      contactForm.email.trim().toLowerCase() === (userData.email || '').toLowerCase() &&
      contactForm.phone.trim() === (userData.phone || '')
    ) {
      triggerError('No changes were made to your email or phone number.', 'Change Contacts', '')
      return
    }

    setLoading(true)
    setSuccessMsg('')
    setErrorMsg('')
    setErrorField('')

    try {
      const response = await updateProfileContact({
        currentPassword: contactForm.currentPassword,
        email: contactForm.email.trim(),
        phone: contactForm.phone.trim(),
      })

      if (response && response.success) {
        setSuccessMsg(response.message || 'Contact details updated successfully!')
        setContactForm(prev => ({ ...prev, currentPassword: '' }))
        setIsSubmittedSuccessfully(true)
        setTimeout(() => {
          navigate('/UserIterfase')
        }, 3000)
      } else {
        triggerError(response, 'Change Contacts')
      }
    } catch (err) {
      triggerError(err, 'Change Contacts')
    } finally {
      setLoading(false)
    }
  }

  // Handle password change submission
  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (!passwordForm.currentPassword) {
      triggerError('Current password is required.', 'Change Password', 'currentPassword')
      return
    }
    if (!passwordForm.newPassword) {
      triggerError('New password is required.', 'Change Password', 'newPassword')
      return
    }
    if (passwordForm.currentPassword === passwordForm.newPassword) {
      triggerError('New password must be different from your current password.', 'Change Password', 'newPassword')
      return
    }
    if (passwordForm.newPassword.length < 8) {
      triggerError('New password must be at least 8 characters long.', 'Change Password', 'newPassword')
      return
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
    if (!passwordRegex.test(passwordForm.newPassword)) {
      triggerError('Password must contain at least one uppercase, lowercase, number, and special character.', 'Change Password', 'newPassword')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      triggerError('New passwords do not match.', 'Change Password', 'confirmNewPassword')
      return
    }

    setLoading(true)
    setSuccessMsg('')
    setErrorMsg('')
    setErrorField('')

    try {
      const response = await updateProfilePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })

      if (response && response.success) {
        setSuccessMsg(response.message || 'Password changed successfully!')
        setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' })
        setIsSubmittedSuccessfully(true)
        setTimeout(() => {
          navigate('/UserIterfase')
        }, 3000)
      } else {
        triggerError(response, 'Change Password')
      }
    } catch (err) {
      triggerError(err, 'Change Password')
    } finally {
      setLoading(false)
    }
  }

  // Handle support ticket submission
  const handleSupportSubmit = async (e) => {
    e.preventDefault()
    if (!supportForm.subject.trim()) {
      triggerError('Subject is required.', 'Contact Support', 'subject')
      return
    }
    if (!supportForm.message.trim()) {
      triggerError('Message is required.', 'Contact Support', 'message')
      return
    }

    setLoading(true)
    setSuccessMsg('')
    setErrorMsg('')
    setErrorField('')

    try {
      const response = await submitSupportTicket({
        subject: supportForm.subject.trim(),
        message: supportForm.message.trim(),
      })

      if (response && response.success) {
        setSuccessMsg(response.message || 'Support ticket submitted successfully!')
        setSupportForm({ subject: '', message: '' })
        setIsSubmittedSuccessfully(true)
        setTimeout(() => {
          navigate('/UserIterfase')
        }, 3000)
      } else {
        triggerError(response, 'Contact Support')
      }
    } catch (err) {
      triggerError(err, 'Contact Support')
    } finally {
      setLoading(false)
    }
  }

  // Navigation tabs definition
  const navigationItems = [
    { name: 'Overview', key: 'overview', icon: PersonIcon },
    { name: 'Change Name', key: 'changeName', icon: PersonIcon },
    { name: 'Change Contacts', key: 'changeContacts', icon: EmailIcon },
    { name: 'Change Password', key: 'changePassword', icon: LockOutlinedIcon },
    { name: 'Language & Region', key: 'languageRegion', icon: LanguageIcon },
    { name: 'Contact Support', key: 'contactSupport', icon: CommentOutlinedIcon },
  ]

  const initials = userData
    ? `${(userData.firstname || 'U')[0]}${(userData.lastname || '')[0] || ''}`.toUpperCase()
    : 'US'

  const fullName = userData
    ? `${userData.firstname || ''} ${userData.lastname || ''}`.trim()
    : 'User Profile'

  const emailDisplay = userData?.email || 'Not available'
  const phoneDisplay = userData?.phone || 'Not available'
  const nationalIdDisplay = userData?.nationallD || userData?.nationalID || 'Not available'

  // Input styles helper
  const inputClass = 'w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 transition-all'
  const inputStyle = {
    background: background.input,
    borderColor: border.strong,
    color: text.primary,
    '--tw-ring-color': border.focus,
  }

  const getFieldStyle = (fieldName) => {
    if (errorField === fieldName) {
      return {
        ...inputStyle,
        borderColor: accent.red,
        '--tw-ring-color': accent.red,
      }
    }
    return inputStyle
  }

  // Render inline field error hint
  const renderInlineFieldError = (fieldName) => {
    if (errorField === fieldName && errorMsg) {
      return (
        <p style={{ color: accent.red }} className="text-xs font-semibold mt-1 flex items-center gap-1 animate-fade-in">
          <ErrorOutlineIcon style={{ fontSize: 13, flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </p>
      )
    }
    return null
  }

  // Render inline form alert banner inside current tab
  const renderFormAlertBanner = () => {
    if (!errorMsg) return null
    return (
      <div
        style={{ background: badge.error, borderColor: `${accent.red}40`, color: accent.red }}
        className="flex items-center gap-3 p-4 rounded-2xl border text-sm font-semibold max-w-xl animate-fade-in shadow-sm my-2"
      >
        <ErrorOutlineIcon style={{ fontSize: 22, flexShrink: 0 }} />
        <div className="flex-1 leading-snug">{errorMsg}</div>
      </div>
    )
  }

  // Render Right-Hand Content Area dynamically
  const renderRightContent = () => {
    if (isSubmittedSuccessfully) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center space-y-5 animate-fade-in">
          <div
            style={{ background: badge.success, borderColor: accent.emerald, color: accent.emerald }}
            className="w-20 h-20 rounded-full flex items-center justify-center border shadow-md animate-bounce"
          >
            <CheckCircleOutlineIcon style={{ fontSize: 44 }} />
          </div>
          <div className="space-y-2">
            <h2 style={{ color: accent.emerald }} className="text-2xl font-bold">Operation Successful!</h2>
            <p className="text-sm font-semibold max-w-md mx-auto">{successMsg}</p>
          </div>
          <div className="space-y-3 pt-4">
            <p style={{ color: text.secondary }} className="text-xs">
              Redirecting you to the dashboard in 3 seconds...
            </p>
            <div style={{ background: background.muted }} className="w-16 h-1 mx-auto rounded-full overflow-hidden relative">
              <div style={{ background: accent.emerald }} className="absolute inset-0 animate-pulse"></div>
            </div>
          </div>
          <button
            onClick={() => navigate('/UserIterfase')}
            style={{ background: button.primary, color: button.text }}
            className="px-6 py-2.5 rounded-xl text-xs font-bold shadow-md hover:opacity-90 transition-all cursor-pointer"
          >
            Go to Dashboard Now
          </button>
        </div>
      )
    }

    switch (activeTab) {
      case 'Overview':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">Profile Overview</h2>
              <p style={{ color: text.secondary }} className="text-xs mt-0.5">Your general account credentials and details.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="p-5 rounded-2xl">
                <div style={{ color: text.secondary }} className="text-xs font-semibold uppercase tracking-wider">Full Name</div>
                <div className="text-base font-bold mt-1">{fullName}</div>
              </div>

              <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="p-5 rounded-2xl">
                <div style={{ color: text.secondary }} className="text-xs font-semibold uppercase tracking-wider">National ID (CIN)</div>
                <div className="text-base font-bold mt-1 flex items-center gap-2">
                  {nationalIdDisplay}
                  <LockOutlinedIcon style={{ fontSize: 14, color: text.secondary }} title="Read-Only Field" />
                </div>
              </div>

              <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="p-5 rounded-2xl">
                <div style={{ color: text.secondary }} className="text-xs font-semibold uppercase tracking-wider">Email Address</div>
                <div className="text-base font-bold mt-1">{emailDisplay}</div>
              </div>

              <div style={{ background: background.card, border: `1px solid ${border.default}` }} className="p-5 rounded-2xl">
                <div style={{ color: text.secondary }} className="text-xs font-semibold uppercase tracking-wider">Phone Number</div>
                <div className="text-base font-bold mt-1">{phoneDisplay}</div>
              </div>
            </div>
          </div>
        )

      case 'Change Name':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">Change Name</h2>
              <p style={{ color: text.secondary }} className="text-xs mt-0.5">Update your first and last names in our system.</p>
            </div>

            {renderFormAlertBanner()}

            <form onSubmit={handleNameSubmit} className="space-y-4 max-w-xl">
              <div className="space-y-1">
                <label style={{ color: text.secondary }} className="block text-xs font-semibold">First Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: text.secondary }}>
                    <PersonIcon style={{ fontSize: 18 }} />
                  </span>
                  <input
                    type="text"
                    required
                    value={nameForm.firstname}
                    onChange={(e) => setNameForm(p => ({ ...p, firstname: e.target.value }))}
                    style={getFieldStyle('firstname')}
                    className={inputClass}
                  />
                </div>
                {renderInlineFieldError('firstname')}
              </div>

              <div className="space-y-1">
                <label style={{ color: text.secondary }} className="block text-xs font-semibold">Last Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: text.secondary }}>
                    <PersonIcon style={{ fontSize: 18 }} />
                  </span>
                  <input
                    type="text"
                    required
                    value={nameForm.lastname}
                    onChange={(e) => setNameForm(p => ({ ...p, lastname: e.target.value }))}
                    style={getFieldStyle('lastname')}
                    className={inputClass}
                  />
                </div>
                {renderInlineFieldError('lastname')}
              </div>

              <div className="pt-2 border-t space-y-1" style={{ borderColor: border.default }}>
                <label style={{ color: text.secondary }} className="block text-xs font-semibold text-rose-500">Current Password (Required)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: text.secondary }}>
                    <LockOutlinedIcon style={{ fontSize: 18 }} />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="Enter current password"
                    value={nameForm.currentPassword}
                    onChange={(e) => setNameForm(p => ({ ...p, currentPassword: e.target.value }))}
                    style={getFieldStyle('currentPassword')}
                    className={inputClass}
                  />
                </div>
                {renderInlineFieldError('currentPassword')}
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ background: button.primary, color: button.text }}
                className="px-6 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? 'Saving...' : 'Save Name'}
              </button>
            </form>
          </div>
        )

      case 'Change Contacts':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">Change Contact Information</h2>
              <p style={{ color: text.secondary }} className="text-xs mt-0.5">Edit your email address and phone details.</p>
            </div>

            {renderFormAlertBanner()}

            <form onSubmit={handleContactSubmit} className="space-y-4 max-w-xl">
              <div className="space-y-1">
                <label style={{ color: text.secondary }} className="block text-xs font-semibold">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: text.secondary }}>
                    <EmailIcon style={{ fontSize: 18 }} />
                  </span>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm(p => ({ ...p, email: e.target.value }))}
                    style={getFieldStyle('email')}
                    className={inputClass}
                  />
                </div>
                {renderInlineFieldError('email')}
              </div>

              <div className="space-y-1">
                <label style={{ color: text.secondary }} className="block text-xs font-semibold">Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: text.secondary }}>
                    <PhoneIcon style={{ fontSize: 18 }} />
                  </span>
                  <input
                    type="text"
                    required
                    value={contactForm.phone}
                    onChange={(e) => setContactForm(p => ({ ...p, phone: e.target.value }))}
                    style={getFieldStyle('phone')}
                    className={inputClass}
                  />
                </div>
                {renderInlineFieldError('phone')}
              </div>

              <div className="pt-2 border-t space-y-1" style={{ borderColor: border.default }}>
                <label style={{ color: text.secondary }} className="block text-xs font-semibold text-rose-500">Current Password (Required)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: text.secondary }}>
                    <LockOutlinedIcon style={{ fontSize: 18 }} />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="Enter current password"
                    value={contactForm.currentPassword}
                    onChange={(e) => setContactForm(p => ({ ...p, currentPassword: e.target.value }))}
                    style={getFieldStyle('currentPassword')}
                    className={inputClass}
                  />
                </div>
                {renderInlineFieldError('currentPassword')}
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ background: button.primary, color: button.text }}
                className="px-6 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? 'Saving...' : 'Save Contacts'}
              </button>
            </form>
          </div>
        )

      case 'Change Password':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">Change Password</h2>
              <p style={{ color: text.secondary }} className="text-xs mt-0.5">Keep your account secure by changing your password periodically.</p>
            </div>

            {renderFormAlertBanner()}

            <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-xl">
              {/* Stacked Input 1: Old Password */}
              <div className="space-y-1">
                <label style={{ color: text.secondary }} className="block text-xs font-semibold">Current Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: text.secondary }}>
                    <LockOutlinedIcon style={{ fontSize: 18 }} />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="Enter current password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm(p => ({ ...p, currentPassword: e.target.value }))}
                    style={getFieldStyle('currentPassword')}
                    className={inputClass}
                  />
                </div>
                {renderInlineFieldError('currentPassword')}
              </div>

              {/* Stacked Input 2: New Password */}
              <div className="space-y-1">
                <label style={{ color: text.secondary }} className="block text-xs font-semibold">New Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: text.secondary }}>
                    <LockOutlinedIcon style={{ fontSize: 18 }} />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="Enter new password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm(p => ({ ...p, newPassword: e.target.value }))}
                    style={getFieldStyle('newPassword')}
                    className={inputClass}
                  />
                </div>
                {renderInlineFieldError('newPassword')}
              </div>

              {/* Stacked Input 3: Confirm New Password */}
              <div className="space-y-1">
                <label style={{ color: text.secondary }} className="block text-xs font-semibold">Confirm New Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: text.secondary }}>
                    <LockOutlinedIcon style={{ fontSize: 18 }} />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="Re-enter new password"
                    value={passwordForm.confirmNewPassword}
                    onChange={(e) => setPasswordForm(p => ({ ...p, confirmNewPassword: e.target.value }))}
                    style={getFieldStyle('confirmNewPassword')}
                    className={inputClass}
                  />
                </div>
                {renderInlineFieldError('confirmNewPassword')}
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ background: button.primary, color: button.text }}
                className="px-6 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        )

      case 'Language & Region':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">{t('profile.languageSection.title')}</h2>
              <p style={{ color: text.secondary }} className="text-xs mt-0.5">{t('profile.languageSection.subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl">
              {/* Arabic Option */}
              <div
                onClick={() => i18n.changeLanguage('ar')}
                style={{
                  background: i18n.language === 'ar' ? `${button.primary}15` : background.card,
                  borderColor: i18n.language === 'ar' ? button.primary : border.default,
                }}
                className="p-5 rounded-2xl border flex flex-col justify-between cursor-pointer hover:shadow-md transition-all relative overflow-hidden"
              >
                {i18n.language === 'ar' && (
                  <span
                    style={{ background: button.primary, color: '#ffffff' }}
                    className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full"
                  >
                    ✓ {t('profile.languageSection.activeBadge')}
                  </span>
                )}
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🇹🇳</span>
                  <div>
                    <h3 className="font-bold text-base">العربية</h3>
                    <p style={{ color: text.secondary }} className="text-xs mt-0.5">RTL Layout (من اليمين لليسار)</p>
                  </div>
                </div>
              </div>

              {/* English Option */}
              <div
                onClick={() => i18n.changeLanguage('en')}
                style={{
                  background: i18n.language === 'en' ? `${button.primary}15` : background.card,
                  borderColor: i18n.language === 'en' ? button.primary : border.default,
                }}
                className="p-5 rounded-2xl border flex flex-col justify-between cursor-pointer hover:shadow-md transition-all relative overflow-hidden"
              >
                {i18n.language === 'en' && (
                  <span
                    style={{ background: button.primary, color: '#ffffff' }}
                    className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full"
                  >
                    ✓ {t('profile.languageSection.activeBadge')}
                  </span>
                )}
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🇬🇧</span>
                  <div>
                    <h3 className="font-bold text-base">English</h3>
                    <p style={{ color: text.secondary }} className="text-xs mt-0.5">LTR Layout (Left to Right)</p>
                  </div>
                </div>
              </div>

              {/* French Option */}
              <div
                onClick={() => i18n.changeLanguage('fr')}
                style={{
                  background: i18n.language === 'fr' ? `${button.primary}15` : background.card,
                  borderColor: i18n.language === 'fr' ? button.primary : border.default,
                }}
                className="p-5 rounded-2xl border flex flex-col justify-between cursor-pointer hover:shadow-md transition-all relative overflow-hidden"
              >
                {i18n.language === 'fr' && (
                  <span
                    style={{ background: button.primary, color: '#ffffff' }}
                    className="absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full"
                  >
                    ✓ {t('profile.languageSection.activeBadge')}
                  </span>
                )}
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🇫🇷</span>
                  <div>
                    <h3 className="font-bold text-base">Français</h3>
                    <p style={{ color: text.secondary }} className="text-xs mt-0.5">LTR Layout (Gauche à Droite)</p>
                  </div>
                </div>
              </div>
            </div>

            <p style={{ color: text.secondary }} className="text-xs italic">
              ℹ️ {t('profile.languageSection.switchNotice')}
            </p>
          </div>
        )

      case 'Contact Support':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold">Contact Support</h2>
              <p style={{ color: text.secondary }} className="text-xs mt-0.5">Submit a message to our support desk for assistance.</p>
            </div>

            {renderFormAlertBanner()}

            <form onSubmit={handleSupportSubmit} className="space-y-4 max-w-xl">
              <div className="space-y-1">
                <label style={{ color: text.secondary }} className="block text-xs font-semibold">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Support ticket subject..."
                  value={supportForm.subject}
                  onChange={(e) => setSupportForm(p => ({ ...p, subject: e.target.value }))}
                  style={getFieldStyle('subject')}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 transition-all"
                />
                {renderInlineFieldError('subject')}
              </div>

              <div className="space-y-1">
                <label style={{ color: text.secondary }} className="block text-xs font-semibold">Message</label>
                <textarea
                  required
                  rows={5}
                  placeholder="How can we help you?"
                  value={supportForm.message}
                  onChange={(e) => setSupportForm(p => ({ ...p, message: e.target.value }))}
                  style={{ ...getFieldStyle('message'), resize: 'none' }}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 transition-all"
                />
                {renderInlineFieldError('message')}
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ background: button.primary, color: button.text }}
                className="px-6 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? 'Submitting...' : 'Send Message'}
              </button>
            </form>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="flex flex-col lg:flex-row lg:items-stretch min-h-screen">
      
      {/* ── Left Sidebar ─────────────────────────────────────────────────── */}
      <div
        style={{ background: background.sidebar, borderRight: `1px solid ${border.default}` }}
        className="lg:w-[22%] px-4 flex flex-col justify-between"
      >
        <div>
          {/* User Profile Header */}
          <div className="px-3 py-5 flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <div
                style={{ background: button.primary, color: '#ffffff' }}
                className="h-10 w-10 p-2 font-bold justify-center flex items-center rounded-full text-sm flex-shrink-0 select-none shadow-sm"
              >
                {initials}
              </div>
              <div className="text-[13px] min-w-0">
                <p style={{ color: text.primary }} className="font-semibold truncate">{fullName}</p>
                <p style={{ color: text.muted }} className="text-xs truncate">Profile Settings</p>
              </div>
            </div>
            {/* Error Message below the avatar image */}
            {errorMsg && (
              <div
                style={{ color: accent.red, background: badge.error, borderColor: `${accent.red}30` }}
                className="text-[11px] font-semibold flex items-center gap-1.5 p-2 rounded-xl border animate-fade-in mt-1 leading-normal shadow-sm"
              >
                <ErrorOutlineIcon style={{ fontSize: 15, color: accent.red, flexShrink: 0 }} />
                <span className="flex-1">{errorMsg}</span>
              </div>
            )}
          </div>

          <hr style={{ background: border.default }} className="border-none h-[0.5px] mb-4" />

          {/* Navigation Links */}
          <ul className="space-y-1">
            {navigationItems.map((item, index) => {
              const isActive = activeTab === item.name
              return (
                <li
                  key={index}
                  style={{
                    background: isActive ? button.primary : 'transparent',
                    color: isActive ? '#ffffff' : text.muted,
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                  }}
                  onClick={() => handleTabChange(item.name)}
                  className="flex rounded-2xl font-bold text-sm gap-3 py-2.5 px-4 items-center hover:opacity-85"
                >
                  <item.icon style={{ fontSize: 18 }} />
                  {t(`profile.tabs.${item.key}`, item.name)}
                </li>
              )
            })}
          </ul>
        </div>

        {/* Sidebar Footer Back Button */}
        <div className="py-6 px-2">
          <button
            onClick={() => navigate('/UserIterfase')}
            style={{
              border: `1px solid ${border.default}`,
              color: text.primary,
              background: background.card
            }}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-bold shadow-sm hover:opacity-90 transition-all cursor-pointer"
          >
            <ArrowBackOutlinedIcon style={{ fontSize: 14 }} />
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* ── Right Content Area ───────────────────────────────────────────── */}
      <div
        style={{ background: background.page, color: text.primary }}
        className="lg:w-[78%] py-7 px-6 min-h-screen relative flex flex-col justify-between"
      >
        <div className="space-y-6">
          {/* Top Row: Language Switcher & Theme Switcher */}
          <div className="flex justify-end items-center gap-2">
            {/* Language Cycle Button */}
            <button
              onClick={() => {
                const cur = i18n.language || 'en'
                if (cur.startsWith('ar')) i18n.changeLanguage('en')
                else if (cur.startsWith('en')) i18n.changeLanguage('fr')
                else i18n.changeLanguage('ar')
              }}
              style={{
                background: background.card,
                color: text.primary,
                border: `1px solid ${border.default}`
              }}
              className="flex items-center justify-center h-10 w-10 rounded-full shadow-sm hover:opacity-90 transition-all duration-200 cursor-pointer font-bold text-sm select-none"
              title="Switch Language"
            >
              <span>
                { (i18n.language || 'en').startsWith('ar') ? 'AR' : (i18n.language || 'en').startsWith('fr') ? 'FR' : 'EN' }
              </span>
            </button>

            {/* Theme Switcher */}
            <button
              onClick={toggleTheme}
              style={{
                background: background.card,
                color: text.primary,
                border: `1px solid ${border.default}`
              }}
              className="flex items-center justify-center p-2.5 rounded-2xl shadow-sm hover:opacity-90 transition-all duration-200 cursor-pointer"
              title="Toggle Theme"
            >
              {mode === 'dark' ? (
                <LightModeOutlinedIcon className="text-amber-400" style={{ fontSize: 18 }} />
              ) : (
                <DarkModeOutlinedIcon className="text-slate-600" style={{ fontSize: 18 }} />
              )}
            </button>
          </div>

          {/* Active View Render */}
          <div className="animate-fade-in">
            {renderRightContent()}
          </div>
        </div>
      </div>
    </div>
  )
}