import React, { useState, useRef } from 'react'
import { dotUser } from '../context/UserContext'
import useTokens from '../hocks/themeToken'
import { useNavigate, useLocation } from 'react-router-dom'

export default function SwitchAccunt() {
  const { setFormStep, sossionsUser, switchAccount, verifySwitchOtp, deleteSavedSession, AuthError, setAuthError, setUserData } = dotUser()
  const { text, border, background, button } = useTokens()
  const navigate = useNavigate()
  const location = useLocation()

  // Screens: 'list' | 'password' | 'otp'
  const [screen, setScreen] = useState('list')
  const [selectedSession, setSelectedSession] = useState(null)
  const [pendingOtpData, setPendingOtpData] = useState(null) // { userId, sessionId, email }

  const [password, setPassword] = useState("")
  const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""])
  const otpRefs = useRef([])

  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState(null)
  const [loadingSessionId, setLoadingSessionId] = useState(null)

  // ── Helpers ──────────────────────────────────────────────────────────────
  const getInitials = (user) => {
    const first = user?.firstname?.charAt(0) || ''
    const last = user?.lastname?.charAt(0) || ''
    return (first + last).toUpperCase() || 'U'
  }

  const resetToList = () => {
    setScreen('list')
    setSelectedSession(null)
    setPendingOtpData(null)
    setPassword("")
    setOtpCode(["", "", "", "", "", ""])
    setLocalError(null)
    setAuthError(null)
  }

  // ── Step 1: Click on account card (SSO attempt) ───────────────────────
  const handleSelectAccount = async (session) => {
    if (loading) return
    setLocalError(null)
    setAuthError(null)
    setLoading(true)
    setLoadingSessionId(session._id)
    try {
      const data = await switchAccount(session._id, null)
      if (data && data.passwordRequired) {
        setSelectedSession(session)
        setScreen('password')
      } else if (data && data.otpRequired) {
        setPendingOtpData({ userId: data.user.id, sessionId: data.sessionId, email: data.user.email, user: data.user })
        setScreen('otp')
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to switch account"
      setLocalError(msg)
    } finally {
      setLoading(false)
      setLoadingSessionId(null)
    }
  }

  // ── Step 2a: Password submit ──────────────────────────────────────────
  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (!password) { setLocalError("Please enter your password"); return }
    setLocalError(null)
    setLoading(true)
    try {
      const data = await switchAccount(selectedSession._id, password)
      if (data && data.otpRequired) {
        setPendingOtpData({ userId: data.user.id, sessionId: data.sessionId, email: data.user.email, user: data.user })
        setScreen('otp')
        setPassword("")
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Incorrect password"
      setLocalError(msg)
    } finally {
      setLoading(false)
    }
  }

  // ── Step 2b: OTP input handling ───────────────────────────────────────
  const handleOtpChange = (value, index) => {
    if (!/^\d*$/.test(value)) return
    const next = [...otpCode]
    next[index] = value.slice(-1)
    setOtpCode(next)
    if (value && index < 5) otpRefs.current[index + 1]?.focus()
  }

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpCode[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    if (pasted.length === 6) {
      setOtpCode(pasted.split(""))
      otpRefs.current[5]?.focus()
    }
  }

  // ── Step 3: OTP submit ────────────────────────────────────────────────
  const handleOtpSubmit = async (e) => {
    e.preventDefault()
    const code = otpCode.join("")
    if (code.length < 6) { setLocalError("Please enter the full 6-digit code"); return }
    setLocalError(null)
    setLoading(true)
    try {
      await verifySwitchOtp(pendingOtpData.userId, pendingOtpData.sessionId, code)
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Invalid code"
      setLocalError(msg)
      setOtpCode(["", "", "", "", "", ""])
      otpRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  // ── Delete session ────────────────────────────────────────────────────
  const handleDeleteSession = async (e, sessionId) => {
    e.stopPropagation()
    if (!window.confirm("Are you sure you want to remove this account from this device?")) return
    try {
      await deleteSavedSession(sessionId)
      if (selectedSession?._id === sessionId) resetToList()
    } catch (err) {
      console.error("Failed to delete saved session:", err)
    }
  }

  const handleUseAnotherAccount = () => {
    setUserData(null)
    setFormStep("form")
    if (location.pathname !== "/signin") navigate("/signin")
  }

  const activeUser = selectedSession?.userId || selectedSession?.userID

  // ══════════════════════════════════════════════════════════════════════
  // SCREEN: OTP
  // ══════════════════════════════════════════════════════════════════════
  if (screen === 'otp' && pendingOtpData) {
    return (
      <div className="w-full">
        {/* Back button */}
        <button
          type="button"
          onClick={resetToList}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back to accounts list
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <div
            style={{ background: background.input, borderColor: border.strong }}
            className="w-16 h-16 rounded-2xl border flex items-center justify-center mx-auto mb-4 shadow-sm"
          >
            <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-lime-600" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <h2 style={{ color: text.primary }} className="font-display text-2xl font-bold tracking-tight mb-1">
            Verify Your Identity
          </h2>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">
            We sent a 6-digit code to{" "}
            <span className="text-lime-600 font-medium">
              {pendingOtpData.email?.replace(/(.{2}).+(@.+)/, "$1•••$2")}
            </span>
            . Enter it below to continue.
          </p>
        </div>

        {/* OTP Form */}
        <form onSubmit={handleOtpSubmit} className="space-y-6">
          {/* 6 OTP Boxes */}
          <div className="flex items-center justify-center gap-3" onPaste={handleOtpPaste}>
            {otpCode.map((digit, i) => (
              <input
                key={i}
                ref={el => otpRefs.current[i] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleOtpChange(e.target.value, i)}
                onKeyDown={e => handleOtpKeyDown(e, i)}
                style={{
                  background: background.input,
                  borderColor: digit ? "rgb(101 163 13 / 0.7)" : border.strong,
                  color: text.primary
                }}
                className="w-12 h-14 text-center text-xl font-bold rounded-xl border focus:outline-none focus:ring-2 focus:ring-lime-600/40 transition-all duration-200 caret-lime-600"
              />
            ))}
          </div>

          {(localError || AuthError) && (
            <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
              {localError || AuthError}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || otpCode.join("").length < 6}
            style={{ background: button.primary, color: text.primary }}
            className="w-full py-3.5 font-semibold rounded-xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading && (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {loading ? "Verifying..." : "Confirm & Sign In"}
          </button>

          <p className="text-center text-xs text-muted-foreground">
            Didn't receive the code?{" "}
            <button
              type="button"
              onClick={() => {
                setOtpCode(["", "", "", "", "", ""])
                setLocalError(null)
                handleSelectAccount(selectedSession || { _id: pendingOtpData.sessionId })
              }}
              className="text-lime-600 hover:text-lime-500 font-medium transition-colors"
            >
              Resend code
            </button>
          </p>
        </form>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════════
  // SCREEN: PASSWORD
  // ══════════════════════════════════════════════════════════════════════
  if (screen === 'password' && selectedSession && activeUser) {
    return (
      <div className="w-full">
        {/* Back */}
        <button
          type="button"
          onClick={resetToList}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-5"
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back to accounts list
        </button>

        {/* User Header */}
        <div className="text-center mb-8">
          <div
            style={{ borderColor: border.strong }}
            className="w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-xl bg-lime-600/10 text-lime-600 border mx-auto mb-4"
          >
            {getInitials(activeUser)}
          </div>
          <h2 style={{ color: text.primary }} className="font-display text-2xl font-bold tracking-tight mb-1">
            {activeUser.firstname} {activeUser.lastname}
          </h2>
          <p className="text-muted-foreground text-sm">{activeUser.email}</p>
        </div>

        {/* Password Form */}
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label style={{ color: text.primary }} className="block text-sm font-medium mb-1.5">
              Enter Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoFocus
              style={{ background: background.input, borderColor: border.strong }}
              className="w-full px-4 py-2.5 rounded-xl border bg-card text-card-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring text-sm transition-colors"
            />
          </div>

          {(localError || AuthError) && (
            <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {localError || AuthError}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ background: button.primary, color: text.primary }}
            className="w-full py-3.5 font-semibold rounded-xl hover:opacity-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
          >
            {loading && (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {loading ? "Checking..." : "Continue"}
          </button>
        </form>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════════
  // SCREEN: ACCOUNT LIST (default)
  // ══════════════════════════════════════════════════════════════════════
  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center mb-8">
        <div
          style={{ background: background.input, borderColor: border.strong }}
          className="w-16 h-16 rounded-2xl border flex items-center justify-center mx-auto mb-4 shadow-sm"
        >
          <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-lime-600" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.109A11.386 11.386 0 0012 20.25a11.38 11.38 0 00-3-1.013v-.109c0-1.112.284-2.16.784-3.07M8.25 10.5a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM15.75 18.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM3.007 18.75c0-1.113.285-2.16.786-3.07m0 0a4.121 4.121 0 013.435-2.286 4.12 4.12 0 01-3.437 2.286m-6.872 0v.007m0-.007v-.008M6 10.5a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0z" />
          </svg>
        </div>
        <h2 style={{ color: text.primary }} className="font-display text-2xl font-bold tracking-tight mb-2">
          Select Your Account
        </h2>
        <p className="text-muted-foreground text-sm max-w-sm mx-auto">
          Choose a saved account on this device to sign in quickly.
        </p>
      </div>

      {/* Account List */}
      <div className="space-y-3.5 mb-6 max-h-[320px] overflow-y-auto pr-1">
        {localError && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {localError}
          </div>
        )}

        {sossionsUser && sossionsUser.length > 0 ? (
          sossionsUser.map((session, idx) => {
            const user = session.userId || session.userID
            if (!user) return null

            const isThisLoading = loading && loadingSessionId === session._id

            return (
              <div
                key={session._id || idx}
                onClick={() => handleSelectAccount(session)}
                style={{
                  background: background.input,
                  borderColor: isThisLoading ? "rgb(101 163 13 / 0.6)" : border.strong
                }}
                className={`group relative flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 transform overflow-hidden ${isThisLoading ? "cursor-wait scale-[0.99]" : "cursor-pointer hover:border-lime-600/60 hover:shadow-md hover:shadow-lime-600/5 hover:-translate-y-0.5"}`}
              >
                {/* Loading overlay */}
                {isThisLoading && (
                  <div className="absolute inset-0 bg-lime-600/5 flex items-center justify-center backdrop-blur-[1px] z-10 rounded-2xl">
                    <div className="flex items-center gap-2 text-lime-600 text-xs font-semibold">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Signing in...
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div
                    style={{ borderColor: border.strong }}
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm bg-lime-600/10 text-lime-600 border"
                  >
                    {getInitials(user)}
                  </div>
                  {/* Details */}
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <span style={{ color: text.primary }} className="font-semibold text-sm group-hover:text-lime-600 transition-colors">
                        {user.firstname} {user.lastname}
                      </span>
                      {user.role && user.role !== 'user' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-lime-600/15 text-lime-600 border border-lime-600/25">
                          {user.role}
                        </span>
                      )}
                    </div>
                    <span className="block text-muted-foreground text-xs font-medium">{user.email}</span>
                    {session.device && (
                      <span className="block text-muted-foreground/50 text-[10px] truncate max-w-[180px]">
                        {session.device}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right controls */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => handleDeleteSession(e, session._id)}
                    className="text-muted-foreground/40 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-500/5 transition-colors"
                    title="Remove account from device"
                  >
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                  <div className="text-muted-foreground group-hover:text-lime-600 transition-colors transform group-hover:translate-x-1 duration-300 flex items-center justify-center">
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div className="text-center py-8 text-muted-foreground text-sm">
            No accounts saved on this device.
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={handleUseAnotherAccount}
          style={{ borderColor: border.strong, color: text.primary }}
          className="w-full py-3 px-4 font-semibold text-sm rounded-xl border hover:bg-lime-600/5 transition-all flex items-center justify-center gap-2"
        >
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Use another account
        </button>

        {location.pathname === "/signin" && (
          <button
            type="button"
            onClick={() => { setFormStep("form"); navigate("/register") }}
            className="w-full py-2.5 px-4 text-xs font-semibold text-lime-600 hover:text-lime-500 transition-all text-center"
          >
            Don't have an account? Register here
          </button>
        )}
      </div>
    </div>
  )
}