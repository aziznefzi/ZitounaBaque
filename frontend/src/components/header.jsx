import React, { useEffect, useState } from 'react'
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';  
import NightlightRoundIcon from '@mui/icons-material/NightlightRound';
import { Link } from 'react-scroll';
import titleDark from "../image/titleDark.png"
import titleLight from "../image/titleLight.png"
import { dotTheme } from '../context/ThemeContext';
import { useTheme } from '@mui/material/styles';
import { tokens } from '../theme/theme';
import Card from '@mui/material/Card';
import useTokens from '../hocks/themeToken';
import { useLocation, useNavigate } from 'react-router-dom';
import { dotUser } from '../context/UserContext';

export default function Header() {
const nav = ["Home", "Services", "About", "Branches"]
const {mode, setMode, themeTokens} = dotTheme()
const theme = useTheme()

const {background, border, text, button} = useTokens()
const navigate = useNavigate()
const location = useLocation()
const [BBtnState, setBBtnState] = useState("signin")
const {userData, token, setUserData, logout, setAuthError, setFormStep} = dotUser()

useEffect(() => console.log("header token", token), [token])

  return (
    <div style={{
      background: background.card,
      borderColor: border.strong,
      color: text.muted
      }} className='sticky top-0 z-50 border-b border-border'>
      <div className='flex items-center justify-between w-[90%] lg:w-[80%] mx-auto'>
          <img onClick={() => {navigate("/")}} className='w-44 cursor-pointer' src={mode === "dark" ? titleDark : titleLight} alt="" />
          {!token && location.pathname !== "/signin" && location.pathname !== "/register" ?(
           <ul className='hidden md:flex gap-4'>
          {nav.map((item, index) => <li key={index} className='font-bold cursor-pointer'><Link smooth={true} duration={500} to={`${item}`}>{item}</Link></li>)}
          </ul> 
          ): ""}
        <div className='flex items-center gap-3'>
          {mode === "dark" && (<WbSunnyOutlinedIcon onClick={() => {setMode("light")}} className='bg-lime-700/20 border border-lime-700/40 rounded-sm text-lime-700'/>)}
          {mode === "light" && (<NightlightRoundIcon onClick={() => {setMode("dark")}} className='bg-lime-700/20 border border-lime-700/40 rounded-sm text-lime-700'/>)}
          {!token ? (
           <div className='hidden sm:flex gap-2'>
            <button
            onClick={() => {
              navigate("/signin");
              setFormStep("form");
              setBBtnState("signin"); 
              setUserData(null);
              setAuthError(null)
              localStorage.removeItem("user")
            }}
            style={{
              background:  BBtnState === "signin" ? button.primary : "",
              color: BBtnState === "signin" ? text.primary : text.muted,
              borderColor: text.muted
            }}
            className=' rounded-sm border px-3 py-1 '>Sign in</button>
            <button
            onClick={() => {
              navigate("/register");
              setFormStep("form")
              setBBtnState("register");
              setUserData(null);
              setAuthError(null)
              localStorage.removeItem("user")
            }}
           style={{
              background:  BBtnState === "register" ? button.primary : "",
              color: BBtnState === "register" ? text.primary : text.muted,
              borderColor: text.muted
            }}
            className='rounded-sm px-3 py-1 border'>Register</button>
          </div>
          ) : (
          <button
            onClick={logout}
             style={{
              color: text.muted,
              borderColor: text.muted
            }}
            className='rounded-sm px-3 py-1 border'>Logout</button>
          )}
        </div>
      </div>
    </div>
  )
}
