import React from 'react'
import {Element} from "react-scroll"
import BgHome from "../../image/BgHome.avif" 
import { dotTheme } from '../../context/ThemeContext'
import useTokens from '../../hocks/themeToken'

import Brightness1Icon from '@mui/icons-material/Brightness1';
import { useTheme } from '@mui/material/styles'
import { useNavigate } from 'react-router-dom'
import { dotUser } from '../../context/UserContext'
import { useTranslation } from 'react-i18next'

export default function Home() {
const {text, button, background} = useTokens()
const {token} = dotUser()
const theme = useTheme()
const navigate = useNavigate()
const { t } = useTranslation()

  return (
    <Element id='Home'>
      <div
       className='relative inset-0 flex flex-col items-center px-4 sm:px-6 md:px-20 lg:px-40 xl:px-80 overflow-hidden bg-cover bg-center bg-no-repeat py-12 sm:py-16 md:py-20 lg:py-28'
       style={{backgroundImage: `url(${BgHome})`}}>
        <div className={theme.palette.mode === "dark" ? "absolute inset-0 bg-gradient-to-r from-[#060e05]/96 via-[#060e05]/88 to-[#0a1a08]/70" : "absolute inset-0 bg-gradient-to-r to-transparent from-olive-50 "}></div>
        <div className='inset-0 relative '>
        <p style={{color: text.secondary}} 
        className=' border bg-lime-700/20 w-fit text-xs px-4 py-1 rounded-2xl flex items-center gap-2'><Brightness1Icon sx={{fontSize: 7}}/> {t('website.home.tagline')}</p>
        <h2  className='flex flex-col text-6xl lg:text-7xl my-5'
         style={{fontFamily: theme.typography.h1.fontFamily,
         fontWeight: theme.typography.h1.fontWeight,
         color: text.muted}}>
        <span style={{color: text.primary}}>{t('website.home.title1')}</span>
        <span>{t('website.home.title2')}</span>
        <span>{t('website.home.title3')}</span></h2>
        <p style={{color: text.muted}} className='max-w-4/5 sm:max-w-3/5 lg:max-w-full'>{t('website.home.description')}</p>
        <div className='mt-6 flex flex-wrap mx'>
          <button onClick={() => {navigate("/UserIterfase")}} className='px-7 py-3 rounded-md w-fit transition-transform hover:-translate-y-0.5 bg-lime-700 hover:bg-lime-800'>{t('website.home.openAccount')}</button>
          {!token && (
          <button onClick={() => {navigate("/signin")}} className='px-7 py-3 rounded-md w-fit' >{t('website.home.signIn')}</button>
          )}
        </div>
        </div>
      </div>
    </Element>
  )
}
