import React from 'react'
import { Element } from 'react-scroll'
import useTokens from '../../hocks/themeToken'
import { useTheme } from '@mui/material/styles'

export default function Services() {
  const {text, border, background} = useTokens()
  const theme = useTheme()

const services = [
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
      </svg>
    ),
    title: 'Personal Banking',
    desc: 'Halal savings accounts, current accounts, and Murabaha personal finance — fully Sharia-compliant.',
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
      </svg>
    ),
    title: 'Business Banking',
    desc: 'Musharaka, Ijara, and Istisna financing to grow your enterprise through ethical Islamic partnerships.',
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
      </svg>
    ),
    title: 'Digital Banking',
    desc: 'Manage accounts, transfer funds, and pay bills securely from our award-winning digital platform.',
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.031.352 5.988 5.988 0 01-2.031-.352c-.483-.174-.711-.703-.589-1.202L18.75 4.97zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 01-2.031.352 5.989 5.989 0 01-2.031-.352c-.483-.174-.711-.703-.589-1.202L5.25 4.97z" />
      </svg>
    ),
    title: 'Islamic Finance',
    desc: 'Sharia-certified investment products, supervised by our independent Sharia Advisory Board of scholars.',
  },
]

  return (
    <Element name='Services' className="max-w-7xl mx-auto py-20 px-4 sm:px-6 ">
      <div className='flex flex-col items-center'>
        <p style={{color: text.muted}} className='uppercase font-bold'>Our Services</p>
        <h2 className='text-5xl flex flex-col my-5 text-center font-bold gap-3' style={{
          fontFamily: theme.typography.h2.fontFamily,
          fontWeight: theme.typography.h2.fontWidth
          }}><span>Everything You Need,</span><span style={{color: text.muted}}>Halal Certified</span></h2>
        <p style={{color: text.muted}} className='text-lg text-center max-w-[500px]'>All products are certified by our Sharia Advisory Board of eminent Islamic scholars.</p>
        
        <div className="grid grid-cols-1 mt-7 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((service, i) => (
              <div
                key={service.title}
                style={{
                  borderColor: border.strong,
                  background: background.card
                }}
                className="group bg-card border rounded-2xl p-6 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-primary/10 cursor-pointer"
              >
                <div className={`mb-5 transition-opacity opacity-75 group-hover:opacity-100 ${i % 2 === 0 ? 'text-primary' : 'text-accent'}`}>
                  {service.icon}
                </div>
                <h3 className="font-display text-xl font-semibold text-card-foreground mb-3">{service.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{service.desc}</p>
              </div>
            ))}
          </div>
      </div>
    </Element>
  )
}
