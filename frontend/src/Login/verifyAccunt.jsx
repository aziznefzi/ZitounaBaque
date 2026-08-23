import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useTokens from '../hocks/themeToken'
import { dotUser } from '../context/UserContext'
import axios from 'axios'
import { jsx } from 'react/jsx-runtime'
import { useTranslation } from 'react-i18next'

function TimerCountdown({ onExpire }) {
  const [time, setTime] = useState(() => {
    try {
      const saved = localStorage.getItem("Auth_code_time");
      return saved ? JSON.parse(saved) : 180;
    } catch {
      return 180;
    }
  });

  useEffect(() => {
    localStorage.setItem("Auth_code_time", JSON.stringify(time));
    if (time <= 0) {
      onExpire();
      return;
    }
    const timer = setInterval(() => {
      setTime((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [time, onExpire]);

  const minute = Math.floor(time / 60);
  const second = time % 60;

  return (
    <p className="font-semibold text-primary">
      Time remaining <span className={` ${minute < 1 ? "text-red-800" : ""}`}>{minute}:{second.toString().padStart(2, "0")}</span>
    </p>
  );
}

export default function VerifyAccunt() {
  const { t } = useTranslation()
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const {userData, setUserData, Formstep, AuthError, setAuthError, diviceID, setFormStep, verifyToken, token, setToken} = dotUser()
  const {text, border, button, background} = useTokens()
  const navigate = useNavigate()
  const resendCooldown = 0

  const activeUser = userData || (() => {
    try {
      const saved = localStorage.getItem("user")
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })()

  const displayEmail = activeUser?.email || activeUser?.user?.email || activeUser?.emailAddress || "your email"

  const handleExpire = () => {
    setFormStep("form")
    navigate("/signin")
    setUserData(null)
    localStorage.removeItem("user")
    localStorage.removeItem("Auth_code_time")
  }
  
  const inputRefs = useRef([]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const char = value.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = char;
    setOtp(newOtp);

    if (char && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (index, e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, otp.length - index);
    if (!pasteData) return;

    const newOtp = [...otp];
    pasteData.split('').forEach((char, i) => {
      newOtp[index + i] = char;
    });
    setOtp(newOtp);

    const nextIndex = Math.min(index + pasteData.length, otp.length - 1);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleSubmet = async (e) => {
    if (e) e.preventDefault()
    
    const enteredCode = otp.join('')
    if (!enteredCode || enteredCode.length < 6) {
      setAuthError("Please enter the complete 6-digit verification code")
      return
    }

    setLoading(true)
    try{
      const data = {
        userId: activeUser?.id || activeUser?._id || activeUser?.user?.id || activeUser?.user?._id,
        code: enteredCode,
        diviseId: diviceID,
        isSignin: window.location.pathname.includes('/signin') || activeUser?.isSignin
      }
      await verifyToken(data)
    }catch(err){
      const msg = err?.response?.data?.message || err?.message || "Verification failed"
      setAuthError && setAuthError(msg)
      console.log(err)
    }finally{
      setLoading(false)
    }
  }
  useEffect(() => {
      console.log(otp)
  }, [otp])
  return (
            <form onSubmit={handleSubmet}>
              {/* Header */}
              <div className="mb-8">
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem("Auth_code_time")
                    setFormStep('form')
                    setUserData(null)
                    setAuthError(null)
                  }}
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-5 rtl:flex-row-reverse"
                >
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                  </svg>
                  {t('auth.back')}
                </button>

                {/* Email icon */}
                <div style={{background: background.input}} className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-5">
                  <svg width="30" height="30" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-primary" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                </div>

                <h1 className="font-display text-3xl font-bold text-foreground mb-2">
                  {t('auth.verifyTitle')}
                </h1>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {t('auth.verifySubtitle')}{' '}
                  <span className="font-semibold text-foreground">{displayEmail}</span>
                </p>
              </div>

              {/* Demo OTP hint */}
              <div style={{background: background.input}} className="mb-7 px-4 py-3 rounded-xl bg-primary/10 border border-primary/25 flex items-center gap-3">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-primary flex-shrink-0" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                </svg>
                <div className="text-xs text-muted-foreground">
                  <TimerCountdown onExpire={handleExpire} />
                </div>
              </div>

              {/* OTP inputs */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-foreground mb-4">
                  {t('auth.requireOTPSub')}
                </label>
                <div className="flex gap-3" >
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      value={digit}
                      ref={(el) => (inputRefs.current[i] = el)}
                      onChange={(e) => handleChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      onFocus={(e) => e.target.select()}
                      onPaste={(e) => handlePaste(i, e)}
                      type="text"
                      inputMode="numeric"
                      style={{
                        background: background.input,
                        borderColor: border.strong
                      }}
                      className={`w-full aspect-square text-center text-xl font-bold font-mono rounded-xl border-2 bg-card text-foreground focus:outline-none transition-all ${
                        digit
                          ? 'border-primary text-primary'
                          : AuthError
                            ? 'border-red-500'
                            : 'border-border focus:border-primary'
                      }`}
                    />
                  ))}
                </div>

                {AuthError && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-red-400">
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                    {AuthError}
                  </div>
                )}
              </div>

              {/* Verify button */}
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
             {loading ? t('auth.verifying') : t('auth.verifyBtn')}
            </button>

              {/* Resend */}
              <div className="text-center text-sm text-muted-foreground">
                {resendCooldown > 0 ? (
                  <span className="text-primary font-medium">
                    Resend in s
                  </span>
                ) : (
                  <button
                     type='submit'
                    className="text-primary font-medium hover:underline"
                  >
                    {t('auth.resendCode')}
                  </button>
                )}
              </div>

              {/* Progress dots */}
         <div className="flex items-center justify-center gap-2 mt-8">
           <div className="w-2 h-2 rounded-full bg-border" />
           <div className="w-6 h-2 rounded-full bg-primary" />
        </div>
    </form>
  )
}
