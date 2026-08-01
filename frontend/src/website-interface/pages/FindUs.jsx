import React from 'react'
import { Element } from 'react-scroll'
import useTokens from '../../hocks/themeToken'

export default function FindUs() {
const branches = [
  { name: 'Tunis Centre', address: 'Av. Habib Bourguiba, Tunis 1000', phone: '+216 71 240 100', hours: 'Mon–Fri: 8h–16h' },
  { name: 'La Marsa', address: '12 Rue du Marché, La Marsa 2070', phone: '+216 71 774 200', hours: 'Mon–Fri: 8h–16h' },
  { name: 'Sfax Centre', address: 'Rue Habib Maazoun, Sfax 3000', phone: '+216 74 220 300', hours: 'Mon–Fri: 8h–16h30' },
  { name: 'Sousse', address: 'Av. Mohamed V, Sousse 4000', phone: '+216 73 220 400', hours: 'Mon–Fri: 8h–16h' },
  { name: 'Bizerte', address: 'Rue 2 Mars 1934, Bizerte 7000', phone: '+216 72 430 500', hours: 'Mon–Fri: 8h–15h30' },
  { name: 'Nabeul', address: 'Av. Hédi Chaker, Nabeul 8000', phone: '+216 72 220 600', hours: 'Mon–Fri: 8h–16h' },
]

const {background, text} = useTokens()

  return (
    <Element name='Branches' className="py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
            <div className="inline-block text-accent text-xs font-semibold tracking-widest uppercase mb-3">Find Us</div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">Our Branches</h2>
            <p className="text-muted-foreground mt-4 max-w-md mx-auto text-base">
              185 branches nationwide — we are always close to you.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {branches.map(branch => (
              <div
                key={branch.name}
                style={{
                  background: background.card,
                  color: text.muted
                }}
                className="bg-card border border-lime-700/30 rounded-2xl p-6 hover:border-primary/50 transition-colors group"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 bg-lime-700/20 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-primary" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 style={{color: text.primary}} className="font-semibold text-card-foreground">{branch.name}</h3>
                    <p className="text-muted-foreground text-sm mt-0.5">{branch.address}</p>
                  </div>
                </div>
                <div className="border-t border-lime-700/50 pt-4 space-y-1.5 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                    </svg>
                    {branch.phone}
                  </div>
                  <div className="flex items-center gap-2">
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {branch.hours}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
    </Element>
  )
}
