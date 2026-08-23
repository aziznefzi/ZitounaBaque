import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useTokens from '../hocks/themeToken'
import { dotUser } from '../context/UserContext'
import VerifyAccunt from './verifyAccunt'
import SwitchAccunt from './switchAccunt'
import { useTranslation } from 'react-i18next'

export default function Signin() {
  const { t } = useTranslation()

const [loading, setLoading] = useState(false)
const {setAuthError, Formstep, setFormStep, AuthError, signin, userData, sossionsUser} = dotUser()
const [form, setForm] = useState({
  email: '',
  password: '',
})

const handleChange = (e) => {
  const { name, value, type, checked } = e.target
  setForm((prev) => ({
    ...prev,
    [name]: type === 'checkbox' ? checked : value,
  }))
}


const handleSubmit = async (e) => {
  e.preventDefault()
  setLoading(true)
  try{
    if(form.email && form.password){
      await signin(form)
      setAuthError(null)
    }
  }catch(err){
    console.log(err)
  }finally {
    setLoading(false)
  }
}

const {text, border, button, background} = useTokens()
const navigate = useNavigate()

useEffect(() => {
  localStorage.setItem("form_step", Formstep)
  if (Formstep === "form") {
    localStorage.removeItem("Auth_code_time")
  }
}, [Formstep])

useEffect(() => {
  if (userData?.email) {
    setForm(prev => ({ ...prev, email: userData.email }))
  }
}, [userData])

const inputClass ='w-full px-4 py-2.5 rounded-xl border border-border bg-card text-card-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring text-sm transition-colors'
const inputStyle = {
  background: background.input,
  borderColor: border.strong
}
  return (
   <div className="min-h-[calc(100vh-64px)] flex">
      {/* ── Left decorative panel ────────────────────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-[44%] p-12 bg-lime-700/30 relative overflow-hidden">
        {/* Full-image overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=900&h=1200&fit=crop&auto=format')",
          }}
        />

        {/* Geometric pattern */}
        <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="auth-geo" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M40 8L46 26H64L50 37L56 55L40 44L24 55L30 37L16 26H34Z" fill="none" stroke="white" strokeWidth="1" />
              <circle cx="40" cy="40" r="3.5" fill="white" opacity="0.4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#auth-geo)" />
        </svg>

        <div className="relative">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm rtl:flex-row-reverse"
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            {t('auth.backToHome')}
          </button>
        </div>

        <div className="relative">
          <div className="font-display text-5xl font-bold text-white leading-tight mb-6">
           {t('auth.welcomeBack')}
          </div>
          <p className="text-white/65 text-base leading-relaxed max-w-xs">
              {t('auth.accessMsg')}
          </p>
        </div>

        <div className="relative border-t border-white/20 pt-6">
          <p className="text-white/50 text-sm italic">
            {t('auth.quranQuote')}
          </p>
        </div>
      </div>

      {/* ── Right form panel ─────────────────────────────────────────── */}
      {Formstep === "form" && (
      <div style={{color: text.muted}} className="flex-1 flex items-start justify-center p-6 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-md pt-6">
          <div className="mb-8">
            <h1
            style={{color: text.primary}}
            className="font-display text-3xl font-bold mb-2">
              {t('auth.signinTitle')}
            </h1>
            <p className="text-muted-foreground text-sm">
              {t('auth.noAccount')}
              <Link
                to="/register"
                className="text-primary font-medium hover:underline mx-1"
              >
                {t('auth.registerBtn')}
              </Link>
            </p>
          </div>

          {AuthError && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {AuthError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label style={{color: text.primary}} className="block text-sm font-medium mb-1.5">{t('auth.emailLabel')}</label>
              <input style={inputStyle} type="email" name='email' required value={form.email} onChange={handleChange} placeholder="ahmed@example.tn" className={inputClass} />
            </div>

            <div>
              <label style={{color: text.primary}} className="block text-sm font-medium text-foreground mb-1.5">{t('auth.passwordLabel')}</label>
              <input style={inputStyle} type="password" name='password' required value={form.password} onChange={handleChange} placeholder="••••••••" className={inputClass} />
            </div>

              <div className="flex justify-between items-center my-1.5">
                {sossionsUser && sossionsUser.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setFormStep("switchAccunt")}
                    className="text-sm font-semibold text-lime-600 hover:text-lime-700 hover:underline"
                  >
                    {t('auth.switchAccount')}
                  </button>
                ) : (
                  <div></div>
                )}
                <button type="button" className="text-sm text-primary hover:underline">{t('auth.forgotPassword')}</button>
              </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                background: button.primary,
                color: text.primary
              }}
              className="w-full py-3.5 font-semibold rounded-xl hover:opacity-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {loading && (
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
             {loading ? t('auth.signingIn') : t('auth.loginBtn')}
            </button>
          </form>
        </div>
      </div>
      )}
      {Formstep === "auth" && (
        <div style={{color: text.muted}} className="flex-1 flex items-start justify-center p-6 sm:p-12 overflow-y-auto">
          <div className="w-full max-w-md pt-6">
            <VerifyAccunt />
          </div>
        </div>
      )}
      {(Formstep === "switchAccunt" || Formstep === "savedaccunts") && (
        <div style={{color: text.muted}} className="flex-1 flex items-start justify-center p-6 sm:p-12 overflow-y-auto">
          <div className="w-full max-w-md pt-6">
            <SwitchAccunt />
          </div>
        </div>
      )}
    </div>
  )
}
