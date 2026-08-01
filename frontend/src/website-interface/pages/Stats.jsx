import React from 'react'
import useTokens from '../../hocks/themeToken'

export default function Stats() {
const {background, accent} = useTokens()
const stats = [
  { value: '1.2M+', label: 'Clients' },
  { value: '185', label: 'Branches' },
  { value: '15', label: 'Years Serving Tunisia' },
  { value: '4.8★', label: 'App Store Rating' },
]
  return (
    <div style={{background: accent.statsBar}} className='grid grid-cols-2 md:grid-cols-4 divide-x divide-white/20'>
        {stats.map(stat => (
            <div key={stat.label} className="py-9 px-6 text-center">
              <div className="font-display text-3xl sm:text-4xl font-bold text-white">{stat.value}</div>
              <div className="text-white/65 text-sm mt-1.5">{stat.label}</div>
             </div>
       ))}</div>
  )
}
