import React from 'react'
import useTokens from '../../hocks/themeToken'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Join() {
const {background, border, button, text} = useTokens()
const navigate = useNavigate()
const { t } = useTranslation()

  return (
       <section style={{background: background.card}} className="py-24 px-4 sm:px-6 bg-secondary/50">
        <div className="max-w-4xl mx-auto" style={{background: background.muted}}>
          <div style={{borderColor: border.strong}} className="relative bg-card border rounded-3xl p-10 sm:p-14 overflow-hidden text-center">
            <div className="relative">
              <div 
              style={{color: text.muted}}
              className="inline-block text-accent text-xs font-semibold tracking-widest uppercase mb-4">
                {t('website.join.tagline')}
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-4 leading-tight">
                {t('website.join.title1')}
                <span style={{color: text.muted}} className="text-primary italic">{t('website.join.title2')}</span>
              </h2>
              <p style={{color: text.muted}} className="text-muted-foreground text-base mb-9 max-w-lg mx-auto leading-relaxed">
                {t('website.join.description')}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => navigate('/register')}
                  style={{background: button.primary}}
                  className="px-10 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-all hover:-translate-y-0.5 shadow-lg shadow-lime-700/25 hover:shadow-lime-700/45"
                >
                  {t('website.join.openAccountBtn')}
                </button>
                <button
                  onClick={() => navigate('/signin')}
                  style={{borderColor: border.strong}}
                  className="px-10 py-4 border font-semibold rounded-xl hover:bg-secondary transition-all hover:-translate-y-0.5"
                >
                  {t('website.join.signInBtn')}
                </button>
              </div>
              <p style={{color: text.muted}} className="text-muted-foreground text-xs mt-8 italic">
                {t('website.join.quote')}
              </p>
            </div>
          </div>
        </div>
      </section>
  )
}
