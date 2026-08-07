import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useTokens from '../hocks/themeToken'
import { dotUser } from '../context/UserContext'
import { useEffect } from 'react'
import { color } from '@mui/system'
import VerifyAccunt from './verifyAccunt'
import PhoneInputPkg from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
import { isValidPhoneNumber } from 'libphonenumber-js'

const PhoneInput = PhoneInputPkg.default || PhoneInputPkg

export default function Register() {
const [loading, setLoading] = useState(false)
const {register, userData, setAuthError, AuthError, setUserData, Formstep ,setFormStep, token} = dotUser()

const [form, setForm] = useState({
  firstname: '',
  lastname: '',
  email: '',
  phone: '',
  nationallD: '',
  password: '',
  agreeTerms: false,
})

const [confirmPassword, setConfirmPassword] = useState("")

const handleChange = (e) => {
  const { name, value, type, checked } = e.target
  setForm((prev) => ({
    ...prev,
    [name]: type === 'checkbox' ? checked : value,
  }))
}



// useEffect(() => {console.log("time:", time)}, [time])


const handleSubmit = async (e) => {
  e.preventDefault()
  
  const formattedPhone = form.phone ? (form.phone.startsWith('+') ? form.phone : `+${form.phone}`) : ''
  if (!formattedPhone || !isValidPhoneNumber(formattedPhone)) {
    setAuthError("Please enter a valid phone number with country code")
    return
  }

  if (form.password !== confirmPassword) {
    setAuthError("Confirm the password correctly!")
    return
  }

  if (form.password.length < 8) {
    setAuthError("Password must be at least 8 characters long")
    return
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
  if (!passwordRegex.test(form.password)) {
    setAuthError("Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (e.g. Aa/1)")
    return
  }
  
  if(!form.agreeTerms){
    setAuthError("You cannot proceed with the login process unless you agree to our privacy policies.")
    return
  }
  setLoading(true)
  try {
    const res = await register(form)
    setAuthError(null)
  } catch (err) {
    const msg = err?.response?.data?.message || err?.message || "Registration failed"
    setAuthError && setAuthError(msg)
    console.log(err)
  } finally {
    setLoading(false)
  }
}

useEffect(() => {
  localStorage.setItem("form_step", Formstep)
  if (Formstep === "form") {
    localStorage.removeItem("Auth_code_time")
  }
}, [Formstep])

useEffect(() => {
console.log("form_step", Formstep)
}, [Formstep])


const {text, border, button, background, accent} = useTokens()
const navigate = useNavigate()

const inputClass ='w-full px-4 py-2.5 rounded-xl border border-border bg-card text-card-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring text-sm transition-colors'
const inputStyle = {
  background: background.input,
  borderColor: border.strong
}
const phoneInputStyles = {
  containerStyle: { width: '100%' },
  inputStyle: {
    width: '100%',
    height: '42px',
    background: background.input,
    color: text.primary,
    borderColor: border.strong,
    borderRadius: '0.75rem',
    fontSize: '0.875rem',
    boxShadow: 'none',
  },
  buttonStyle: {
    background: background.input,
    borderColor: border.strong,
    borderRadius: '0.75rem 0 0 0.75rem',
  },
  dropdownStyle: {
    background: background.card,
    color: text.primary,
    border: `1px solid ${border.strong}`,
    borderRadius: '0.75rem',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.35)',
  },
  searchStyle: {
    width: '90%',
    margin: '8px auto',
    background: background.secondary,
    color: text.primary,
    borderRadius: '0.5rem',
    border: `1px solid ${border.strong}`,
  },
}

const resendCooldown = 0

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
            className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm"
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Back to Home
          </button>
        </div>

        <div className="relative">
          <div className="font-display text-5xl font-bold text-white leading-tight mb-6">
           Welcome Back
          </div>
          <p className="text-white/65 text-base leading-relaxed max-w-xs">
              Access your Sharia-compliant accounts and manage your finances with confidence.
          </p>
        </div>

        <div className="relative border-t border-white/20 pt-6">
          <p className="text-white/50 text-sm italic">
            "And Allah has permitted trade and forbidden interest." — Al-Baqarah 2:275
          </p>
        </div>
      </div>

      {/* ── Right form panel ─────────────────────────────────────────── */}
      <div style={{color: text.muted}} className="flex-1 flex items-start justify-center p-6 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-md pt-6">
          {Formstep === "register" && (
            <div className="mb-8">
              <h1
              style={{color: text.primary}}
              className="font-display text-3xl font-bold mb-2">
                Create Account
              </h1>
              <p className="text-muted-foreground text-sm">
                Already have an account?{' '}
                <Link
                  to="/signin"
                  className="text-primary font-medium hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          )}

          {/* Demo hint */}
          {Formstep === "form" && (
           <div className="mb-6 px-4 py-3 rounded-xl bg-primary/10 border border-primary/25 text-xs text-muted-foreground">
            <span className="font-semibold text-primary">Demo —</span>{' '}
            Admin: <code className="bg-card/80 px-1 py-0.5 rounded border border-border">admin@zitouna.tn</code>
            {' · '}User: any other email · password: anything
          </div>
          )}
          {AuthError && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {AuthError}
            </div>
          )}

          {Formstep === 'auth' ? (
            <VerifyAccunt />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">First Name</label>
                  <input type="text" name="firstName" autoComplete="given-name" style={inputStyle} required value={form.firstName} onChange={handleChange} placeholder="Ahmed" className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Last Name</label>
                  <input type="text" name="lastName" autoComplete="family-name" style={inputStyle}  required value={form.lastName} onChange={handleChange} placeholder="Ben Ali" className={inputClass} />
                </div>
              </div>

            <div>
              <label style={{color: text.primary}} className="block text-sm font-medium mb-1.5">Email Address</label>
              <input style={inputStyle} type="email" name="email" autoComplete="email" required value={form.email} onChange={handleChange} placeholder="ahmed@example.tn" className={inputClass} />
            </div>

              <>
                <div>
                  <label style={{color: text.primary}} className="block text-sm font-medium mb-1.5">Phone Number</label>
                  <div>
                    <PhoneInput
                      country={'tn'}
                      enableSearch={true}
                      searchPlaceholder="Search country..."
                      value={form.phone}
                      onChange={(phone) => {
                        const fullPhone = phone ? (phone.startsWith('+') ? phone : `+${phone}`) : ''
                        setForm((prev) => ({ ...prev, phone: fullPhone }))
                      }}
                      {...phoneInputStyles}
                    />
                    <style>{`
                      .react-tel-input .country-list {
                        background: ${background.card} !important;
                        color: ${text.primary} !important;
                        border: 1px solid ${border.strong} !important;
                      }
                      .react-tel-input .country-list .country {
                        color: ${text.primary} !important;
                      }
                      .react-tel-input .country-list .search {
                        background: ${background.secondary} !important;
                        color: ${text.primary} !important;
                        border: 1px solid ${border.strong} !important;
                      }
                      .react-tel-input .country-list .search input {
                        background: ${background.secondary} !important;
                        color: ${text.primary} !important;
                        border: none !important;
                        box-shadow: none !important;
                      }
                      .react-tel-input .country-list .country:hover,
                      .react-tel-input .country-list .country.highlight {
                        background: ${background.secondary} !important;
                        color: ${text.primary} !important;
                      }
                      .react-tel-input .country-list .country .dial-code {
                        color: ${text.secondary} !important;
                      }
                      .react-tel-input .country-list .country:hover .dial-code,
                      .react-tel-input .country-list .country.highlight .dial-code {
                        color: ${accent.main} !important;
                      }
                      .react-tel-input .selected-flag:hover,
                      .react-tel-input .selected-flag:focus,
                      .react-tel-input .selected-flag.open {
                        background: ${background.secondary} !important;
                      }
                      .react-tel-input .selected-flag .arrow {
                        border-top-color: ${text.secondary} !important;
                      }
                      .react-tel-input .form-control:focus {
                        border-color: ${border.focus} !important;
                        box-shadow: 0 0 0 3px ${border.focus}22 !important;
                      }
                    `}</style>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">National ID (CIN)</label>
                  <input type="text" name="cin" autoComplete="off" required style={inputStyle} value={form.cin} onChange={handleChange} placeholder="12345678" className={inputClass} />
                </div>
              </>

            <div>
              <label style={{color: text.primary}} className="block text-sm font-medium text-foreground mb-1.5">Password</label>
              <input style={inputStyle} type="password" name="password" autoComplete="new-password" required value={form.password} onChange={handleChange} placeholder="••••••••" className={inputClass} />
            </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Confirm Password</label>
                <input type="password" name="confirmPassword" autoComplete="new-password" required style={inputStyle} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" className={inputClass} />
              </div>

              <div className="text-right">
                <button type="button" className="text-sm text-primary hover:underline">Forgot password?</button>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={form.agreeTerms}
                  onChange={handleChange}
                  className="mt-0.5 w-4 h-4 rounded border-border accent-primary shrink-0"
                />
                <span className="text-sm text-muted-foreground leading-relaxed">
                  I agree to the{' '}
                  <button type="button" className="text-primary hover:underline">Terms of Service</button>
                  {' '}and{' '}
                  <button type="button" className="text-primary hover:underline">Privacy Policy</button>
                  , and confirm all information is accurate.
                </span>
              </label>

            <button
              type="submit"
              disabled={loading || !form.agreeTerms}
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
             Create My Account
            </button>
          </form>
          )}

          

          <div className='flex flex-col gap-2 items-center justify-center my-7'>
           <div className='w-10 h-2 flex' style={{background: background.input}}>
             <div className='w-1/2' style={{background: Formstep === "form" ? button.primary : ""}}></div>
             <div className='w-1/2' style={{background: Formstep === "auth" ? button.primary : ""}}></div>
           </div>
           <p>{`Step ${Formstep === "register"? "1": "2"} of 2 — ${Formstep === "auth" ? "Email Verification": "Account Details"}`}</p>
          </div>
        </div>
      </div>
    </div>  )
}
