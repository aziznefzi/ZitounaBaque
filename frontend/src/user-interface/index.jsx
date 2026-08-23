import React, { useState } from 'react'
import { dotUser } from '../context/UserContext'

import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined'
import SwapVertOutlinedIcon from '@mui/icons-material/SwapVertOutlined'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import CommentOutlinedIcon from '@mui/icons-material/CommentOutlined'

import useTokens from '../hocks/themeToken'
import Overview from './pages/Overview'
import Transactions from './pages/Transactions'
import Appointments from './pages/appointments'
import Contact from './pages/Contact'
import { useNavigate } from 'react-router-dom'

import { useTranslation } from 'react-i18next'

export default function User_iterfase() {
  const { t } = useTranslation()
  const { userData } = dotUser()
  const navigate = useNavigate()
  const { background, border, button, text } = useTokens()
  const [sideStep, setSideStep] = useState('Overview')

  const sideBar = [
    { icon: GridViewOutlinedIcon,       name: 'Overview', key: 'overview' },
    { icon: SwapVertOutlinedIcon,       name: 'Transactions', key: 'transactions' },
    { icon: CalendarTodayOutlinedIcon,  name: 'Appointments', key: 'appointments' },
    { icon: CommentOutlinedIcon,        name: 'Contact Branch', key: 'contactBranch' },
  ]

  const renderPage = () => {
    switch (sideStep) {
      case 'Overview':     return <Overview setSideStep={setSideStep} />
      case 'Transactions': return <Transactions />
      case 'Appointments': return <Appointments />
      case 'Contact Branch': return <Contact />
      default:             return <Overview setSideStep={setSideStep} />
    }
  }

  const initials = userData
    ? `${(userData.ferstname || userData.firstname || 'U')[0]}${(userData.lastname || '')[0] || ''}`
    : 'US'

  const fullName = userData
    ? `${userData.ferstname || userData.firstname || ''} ${userData.lastname || ''}`.trim()
    : 'User'

  const accountNo = userData?.accountNumber || 'ZIT-2024-4892'

  return (
    <div className='flex flex-col lg:flex-row lg:items-stretch min-h-screen'>
      {/* Sidebar */}
      <div
        style={{ background: background.sidebar, borderRight: `1px solid ${border.default}` }}
        className='lg:w-[22%] px-4'
      >
        {/* User Info */}
        <div className='flex px-3 py-5 items-center gap-3'>
          <div
            onClick={() => {navigate("/UserIterfase/profile")}}
            style={{ background: button.primary, color: '#ffffff' }}
            className='h-10 w-10 p-2 font-bold justify-center cursor-pointer flex items-center rounded-full text-sm flex-shrink-0'
          >
            {initials}
          </div>
          <div className='text-[13px] min-w-0'>
            <p style={{ color: text.primary }} className='font-semibold truncate'>{fullName}</p>
            <p style={{ color: text.muted }} className='text-xs truncate'>{accountNo}</p>
          </div>
        </div>

        <hr style={{ background: border.default }} className='border-none h-[0.5px]' />

        {/* Navigation */}
        <ul className='py-4'>
          {sideBar.map((item, index) => {
            const isActive = sideStep === item.name
            return (
              <li
                key={index}
                style={{
                  background: isActive ? button.primary : 'transparent',
                  color: isActive ? '#ffffff' : text.muted,
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                }}
                onClick={() => setSideStep(item.name)}
                className='flex rounded-2xl my-1 font-bold text-sm gap-3 py-2 px-4 items-center hover:opacity-80'
              >
                <item.icon style={{ fontSize: 20 }} />
                {t(`dashboard.${item.key}`, item.name)}
              </li>
            )
          })}
        </ul>
      </div>

      {/* Main Content */}
      <div
        style={{ background: background.page }}
        className='lg:w-[78%] py-7 px-6 min-h-screen'
      >
        {renderPage()}
      </div>
    </div>
  )
}
