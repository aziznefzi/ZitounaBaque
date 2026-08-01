import React from 'react'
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

export default function Header() {
const nav = ["Home", "Services", "About", "Branches"]
const {mode, setMode, themeTokens} = dotTheme()
const theme = useTheme()

const {background, border, text, button} = useTokens()

  return (
    <div style={{
      background: background.card,
      borderColor: border.strong,
      color: text.muted
      }} className='sticky top-0 z-50 border-b border-border'>
      <div className='flex items-center justify-between w-[90%] lg:w-[80%] mx-auto'>
        <img className='w-44' src={mode === "dark" ? titleDark : titleLight} alt="" />
        <ul className='hidden md:flex gap-4'>
          {nav.map((item, index) => <li key={index} className='font-bold cursor-pointer'><Link smooth={true} duration={500} to={`${item}`}>{item}</Link></li>)}
        </ul>
        <div className='flex items-center gap-3'>
          {mode === "dark" && (<WbSunnyOutlinedIcon onClick={() => {setMode("light")}} className='bg-lime-700/20 border border-lime-700/40 rounded-sm text-lime-700'/>)}
          {mode === "light" && (<NightlightRoundIcon onClick={() => {setMode("dark")}} className='bg-lime-700/20 border border-lime-700/40 rounded-sm text-lime-700'/>)}
          <div className='hidden sm:flex gap-2'>
            <button style={{
              color: text.muted,
              borderColor: text.muted
            }} className=' rounded-sm px-3 py-1 '>Signin</button>
            <button 
            style={{background: button.primary}}
            className='rounded-sm px-3 py-1 text-white'>Register</button>
          </div>
        </div>
      </div>
    </div>
  )
}
