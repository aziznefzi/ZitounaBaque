import React, { useEffect, useState } from 'react'
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';  
import NightlightRoundIcon from '@mui/icons-material/NightlightRound';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import { Link } from 'react-scroll';
import titleDark from "../image/titleDark.png"
import titleLight from "../image/titleLight.png"
import { dotTheme } from '../context/ThemeContext';
import { useTheme } from '@mui/material/styles';
import useTokens from '../hocks/themeToken';
import { useLocation, useNavigate } from 'react-router-dom';
import { dotUser } from '../context/UserContext';

import { useTranslation } from 'react-i18next';

export default function Header() {
  const { t, i18n } = useTranslation()
  const nav = ["Home", "Services", "About", "Branches"]
  const {mode, setMode} = dotTheme()
  const theme = useTheme()

  const {background, border, text, button} = useTokens()
  const navigate = useNavigate()
  const location = useLocation()
  const [BBtnState, setBBtnState] = useState("signin")
  const {userData, token, setUserData, logout, setAuthError, setFormStep, sossionsUser} = dotUser()
  const [menuOpen, setMenuOpen] = useState(false)

  const isAuthPage = location.pathname === "/signin" || location.pathname === "/register"

  useEffect(() => console.log("header token", token), [token])

  // Close menu on route change
  useEffect(() => setMenuOpen(false), [location.pathname])

  return (
    <div style={{
      background: background.card,
      borderColor: border.strong,
      color: text.muted
      }} className='sticky top-0 z-50 border-b border-border'>

      {/* ── Main bar ── */}
      <div className='flex items-center justify-between w-[90%] lg:w-[80%] mx-auto py-1'>

        {/* Logo */}
        <img
          onClick={() => { navigate("/"); setMenuOpen(false) }}
          className='w-44 cursor-pointer'
          src={mode === "dark" ? titleDark : titleLight}
          alt="Banque Zitouna"
        />

        {/* Desktop nav links */}
        {!token && !isAuthPage && (
          <ul className='hidden md:flex gap-4'>
            {nav.map((item, index) => {
              const navKey = item.toLowerCase()
              return (
                <li key={index} className='font-bold cursor-pointer'>
                  <Link smooth={true} duration={500} to={item}>{t(`nav.${navKey}`, item)}</Link>
                </li>
              )
            })}
          </ul>
        )}

        {/* Right side: theme toggle + language selector + auth buttons + hamburger */}
        <div className='flex items-center gap-3'>



          {/* Theme toggle */}
          {mode === "dark" && (
            <WbSunnyOutlinedIcon
              onClick={() => setMode("light")}
              className='bg-lime-700/20 border border-lime-700/40 rounded-sm text-lime-700 cursor-pointer'
            />
          )}
          {mode === "light" && (
            <NightlightRoundIcon
              onClick={() => setMode("dark")}
              className='bg-lime-700/20 border border-lime-700/40 rounded-sm text-lime-700 cursor-pointer'
            />
          )}

          {/* Desktop: Sign in / Register / Logout */}
          {!token ? (
            <div className='hidden sm:flex gap-2'>
              <button
                onClick={() => {
                  navigate("/signin");
                  const initialStep = (sossionsUser && sossionsUser.length > 0) ? "switchAccunt" : "form";
                  setFormStep(initialStep);
                  setBBtnState("signin");
                  setUserData(null);
                  setAuthError(null);
                  localStorage.removeItem("user");
                }}
                style={{
                  background:  BBtnState === "signin" ? button.primary : "",
                  color: BBtnState === "signin" ? text.primary : text.muted,
                  borderColor: text.muted
                }}
                className='rounded-sm border px-3 py-1'
              >Sign in</button>

              <button
                onClick={() => {
                  navigate("/register");
                  setFormStep("form");
                  setBBtnState("register");
                  setUserData(null);
                  setAuthError(null);
                  localStorage.removeItem("user");
                }}
                style={{
                  background:  BBtnState === "register" ? button.primary : "",
                  color: BBtnState === "register" ? text.primary : text.muted,
                  borderColor: text.muted
                }}
                className='rounded-sm px-3 py-1 border'
              >Register</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {/* Role Rectangle Badge (Admin or Manager) */}
              {(userData?.role === 'admin' || userData?.role === 'manager') && (
                <button
                  onClick={() => navigate("/AdminInterfase")}
                  title="Go to Admin Interface"
                  style={{
                    background: (userData?.role || '').toLowerCase() === 'manager' ? '#8b5cf6' : (button.primary || '#2e7d32'),
                    color: '#ffffff',
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wider shadow-sm hover:opacity-90 transition-all flex items-center justify-center cursor-pointer"
                >
                  {userData.role}
                </button>
              )}

              {/* User Avatar Circle */}
              {(() => {
                const fn = userData?.ferstname || userData?.firstname || userData?.name || 'U'
                const ln = userData?.lastname || ''
                const initials = `${fn[0] || 'U'}${ln[0] || ''}`.toUpperCase()

                return (
                  <div
                    onClick={() => navigate("/UserIterfase")}
                    title="Go to User Interface"
                    style={{
                      background: button.primary || '#2e7d32',
                      color: '#ffffff',
                    }}
                    className="w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center cursor-pointer shadow-sm hover:scale-105 transition-transform flex-shrink-0"
                  >
                    {initials}
                  </div>
                )
              })()}

              <button
                onClick={logout}
                style={{ color: text.muted, borderColor: text.muted }}
                className="rounded-sm px-3 py-1 border hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Logout
              </button>
            </div>
          )}

          {/* Hamburger — shown on small screens only when not logged in and not on auth pages */}
          {!token && !isAuthPage && (
            <button
              className='sm:hidden flex items-center justify-center p-1 rounded-sm border'
              style={{ borderColor: text.muted, color: text.muted }}
              onClick={() => setMenuOpen(prev => !prev)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <CloseIcon fontSize="small" /> : <MenuIcon fontSize="small" />}
            </button>
          )}

        </div>
      </div>

      {/* ── Mobile dropdown menu ── */}
      {menuOpen && !token && !isAuthPage && (
        <div
          style={{ background: background.card, borderColor: border.strong }}
          className='sm:hidden border-t px-6 py-4 flex flex-col gap-4'
        >
          {/* Nav links */}
          <ul className='flex flex-col gap-3'>
            {nav.map((item, index) => (
              <li
                key={index}
                className='font-bold cursor-pointer'
                onClick={() => setMenuOpen(false)}
              >
                <Link smooth={true} duration={500} to={item}>{item}</Link>
              </li>
            ))}
          </ul>

          {/* Divider */}
          <div style={{ borderColor: border.strong }} className='border-t' />

          {/* Sign in / Register buttons */}
          <div className='flex flex-col gap-2'>
            <button
              onClick={() => {
                navigate("/signin");
                const initialStep = (sossionsUser && sossionsUser.length > 0) ? "switchAccunt" : "form";
                setFormStep(initialStep);
                setBBtnState("signin");
                setUserData(null);
                setAuthError(null);
                localStorage.removeItem("user");
                setMenuOpen(false);
              }}
              style={{
                background: BBtnState === "signin" ? button.primary : "",
                color: BBtnState === "signin" ? text.primary : text.muted,
                borderColor: text.muted
              }}
              className='rounded-sm border px-3 py-2 w-full text-left'
            >Sign in</button>

            <button
              onClick={() => {
                navigate("/register");
                setFormStep("form");
                setBBtnState("register");
                setUserData(null);
                setAuthError(null);
                localStorage.removeItem("user");
                setMenuOpen(false);
              }}
              style={{
                background: BBtnState === "register" ? button.primary : "",
                color: BBtnState === "register" ? text.primary : text.muted,
                borderColor: text.muted
              }}
              className='rounded-sm border px-3 py-2 w-full text-left'
            >Register</button>
          </div>
        </div>
      )}

    </div>
  )
}
