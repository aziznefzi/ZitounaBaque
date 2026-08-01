import React from 'react'
import {Element} from "react-scroll"
import BgAbout from "../../image/BgAbout.avif"
import useTokens from '../../hocks/themeToken'


export default function About() {
const {text, border} = useTokens()
  return (
    <Element name='About'>
    <div className="relative px-4 sm:px-6 overflow-hidden bg-cover bg-center bg-no-repeat" style={{backgroundImage: `url(${BgAbout})`}}>
      <div className="absolute inset-0 bg-gradient-to-r from-[#060e05]/96 via-[#060e05]/88 to-[#0a1a08]/70"></div>
      <div className="relative inset-0 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <p style={{color: text.muted}} className="inline-block text-accent text-xs font-semibold tracking-widest uppercase mb-4">
                About Zitouna Bank
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-white mb-6 leading-tight">
                Finance Rooted in
                <br />
                <span style={{color: text.muted}} className="text-primary italic">Islamic Values</span>
              </h2>
              <p className="text-white/70 text-base leading-relaxed mb-5">
                Founded in 2010, Zitouna Bank is Tunisia&apos;s first Islamic bank, providing a complete range of
                Sharia-compliant banking products. We are committed to ethical finance that benefits individuals,
                businesses, and society as a whole.
              </p>
              <p className="text-white/60 text-base leading-relaxed mb-8">
                Our operations are guided by a dedicated Sharia Advisory Board comprising eminent Islamic scholars
                who ensure all activities comply with Islamic law and promote economic justice.
              </p>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Founded', value: '2010' },
                  { label: 'Headquarters', value: 'Tunis, Tunisia' },
                  { label: 'Total Assets', value: '4.2B TND' },
                  { label: 'Employees', value: '3,200+' },
                ].map(item => (
                  <div
                    key={item.label}
                    className="bg-white/8 border border-white/15 rounded-xl p-4 backdrop-blur-sm"
                  >
                    <div className="text-white/50 text-xs uppercase tracking-wide mb-1">{item.label}</div>
                    <div className="font-display text-xl font-semibold text-white">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              {[
                {
                  title: '100% Sharia Compliant',
                  desc: 'Every product and service reviewed and approved by our independent Sharia Advisory Board.',
                  icon: (
                    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                    </svg>
                  ),
                },
                {
                  title: 'No Riba, No Compromise',
                  desc: 'All financing is structured without interest — your money grows through ethical trade and partnership.',
                  icon: (
                    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.031.352 5.988 5.988 0 01-2.031-.352c-.483-.174-.711-.703-.589-1.202L18.75 4.97zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 01-2.031.352 5.989 5.989 0 01-2.031-.352c-.483-.174-.711-.703-.589-1.202L5.25 4.97z" />
                    </svg>
                  ),
                },
                {
                  title: '15 Years of Trust',
                  desc: '1.2 million Tunisian families have chosen Zitouna Bank since our founding in 2010.',
                  icon: (
                    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                    </svg>
                  ),
                },
                {
                  title: '4.8★ Customer Rating',
                  desc: 'Rated outstanding by clients on both the App Store and Google Play for digital convenience.',
                  icon: (
                    <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                    </svg>
                  ),
                },
              ].map(item => (
                <div
                  key={item.title}
                  className="flex items-start gap-4 bg-white/6 border border-white/12 rounded-2xl p-5 backdrop-blur-sm hover:bg-white/10 transition-colors"
                >
                  <div 
                  style={{
                    color: text.muted,
                  }}
                  className="w-10 h-10 rounded-xl border border-lime-700/60 bg-lime-700/30 flex items-center justify-center flex-shrink-0 text-primary">
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-white text-sm mb-1">{item.title}</div>
                    <div className="text-white/55 text-xs leading-relaxed">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
      </div>
    </div>
    </Element>
  )
}
