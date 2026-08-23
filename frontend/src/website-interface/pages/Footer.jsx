import React from 'react'
import useTokens from '../../hocks/themeToken'
import { Link } from 'react-scroll'
import { useTranslation } from 'react-i18next'

export default function Footer() {
  const { t } = useTranslation()
  const serviceLinks = t('website.footer.serviceLinks', { returnObjects: true }) || []
  const companyLinks = t('website.footer.companyLinks', { returnObjects: true }) || []
  const {background, border, text, button} = useTokens()
  return (
 <footer style={{background: background.muted, borderColor: border.strong}} className="bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            <button onClick={() => navigate('')} className="flex items-center gap-2.5 mb-5 group">
              <div style={{background: button.primary}} className="w-9 h-9 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.5 2 6 4 6 8c0 2 1 4 3 5.5L7 22h10l-2-8.5C17 12 18 10 18 8c0-4-2.5-6-6-6z" fill="white" opacity="0.9"/>
                  <path d="M9 8.5c0-1.66 1.34-3 3-3s3 1.34 3 3" stroke="white" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="text-left">
                <div className="font-display text-lg font-bold text-foreground">Zitouna Bank</div>
                <div className="text-[10px] text-muted-foreground tracking-widest" style={{ fontFamily: 'serif', color: text.muted}}>بنك الزيتونة</div>
              </div>
            </button>
            <p style={{color: text.muted}} className="text-muted-foreground text-sm leading-relaxed mb-5">
              {t('website.footer.description')}
            </p>
            <div className="flex gap-2">
              {['F', 'T', 'in', 'ig'].map((s, i) => (
                <button
                  key={i}
                  className="w-8 h-8 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wide">{t('website.footer.servicesTitle')}</h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((item, i) => (
                <li key={i} style={{color: text.muted}}>
                  <button className="text-sm text-muted-foreground hover:text-primary transition-colors">{item}</button>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wide">{t('website.footer.companyTitle')}</h4>
            <ul className="space-y-2.5">
              {companyLinks.map((item, i) => (
                <li key={i} style={{color: text.muted}}>
                  <button className="text-sm text-muted-foreground hover:text-primary transition-colors">{item}</button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wide">{t('website.footer.contactTitle')}</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li style={{color: text.muted}}>
                <div style={{color: text.primary}} className="text-foreground font-medium text-xs uppercase tracking-wide mb-1">{t('website.footer.headOfficeTitle')}</div>
                {t('website.footer.headOfficeAddress')}
              </li>
              <li style={{color: text.muted}}>
                <div style={{color: text.primary}} className="text-foreground font-medium text-xs uppercase tracking-wide mb-1">{t('website.footer.customerServiceTitle')}</div>
                +216 71 100 100
              </li>
              <li style={{color: text.muted}}>
                <div style={{color: text.primary}} className="text-foreground font-medium text-xs uppercase tracking-wide mb-1">{t('website.footer.emergencyTitle')}</div>
                +216 71 200 200
              </li>
              <li className="pt-1">
                <Link
                  to='Home' smooth={true}
                  style={{background: button.primary}}
                  className="px-5 py-2.5 bg-primary cursor-pointer text-primary-foreground text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity w-full text-center block"
                >
                  {t('website.footer.loginBtn')}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div style={{color: text.muted, borderColor: border.strong}} className="border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div>{t('website.footer.copyright')}</div>
          <div className="flex gap-5">
            <button className="hover:text-foreground transition-colors">{t('website.footer.privacy')}</button>
            <button className="hover:text-foreground transition-colors">{t('website.footer.terms')}</button>
            <button className="hover:text-foreground transition-colors">{t('website.footer.legal')}</button>
            <button className="hover:text-foreground transition-colors">{t('website.footer.cookies')}</button>
          </div>
        </div>
      </div>
    </footer>  )
}
