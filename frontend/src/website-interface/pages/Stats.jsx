import React from 'react'
import useTokens from '../../hocks/themeToken'
import { useTranslation } from 'react-i18next'

export default function Stats() {
const {background, accent} = useTokens()
const { t } = useTranslation()

const stats = [
  { value: '1.2M+', label: t('website.stats.label1') },
  { value: '185', label: t('website.stats.label2') },
  { value: '15', label: t('website.stats.label3') },
  { value: '4.8★', label: t('website.stats.label4') },
]
  return (
    <div style={{background: accent.statsBar}} className='grid grid-cols-2 md:grid-cols-4 divide-x divide-white/20'>
        {stats.map((stat, index) => (
            <div key={index} className="py-9 px-6 text-center">
              <div className="font-display text-3xl sm:text-4xl font-bold text-white">{stat.value}</div>
              <div className="text-white/65 text-sm mt-1.5">{stat.label}</div>
             </div>
       ))}</div>
  )
}
