'use client'

import ContactMap from './ContactMap'

type Props = {
  lang: 'en' | 'ar'
  left: React.ReactNode   // the ActionForm
}

export default function ContactLayout({ lang, left }: Props) {
  const ar = lang === 'ar'
  const t = (en: string, arabic: string) => (ar ? arabic : en)

  return (
    <div className="contact-split">
      <div className="contact-split-left">
        <h2 className="contact-split-title">{t('Send us a message', 'أرسل لنا رسالة')}</h2>
        {left}
      </div>
      <div className="contact-split-right">
        <h2 className="contact-split-title">{t('Find us', 'موقعنا')}</h2>
        <ContactMap lang={lang} />
      </div>
    </div>
  )
}