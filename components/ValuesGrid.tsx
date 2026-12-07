'use client'

import {
  Heart,
  Scale,
  ShieldCheck,
  Eye,
  Handshake,
  Users,
  Accessibility,
  HandHeart,
  Sprout,
  Award,
} from 'lucide-react'

const ICON_MAP = {
  humanity: Heart,
  equity: Scale,
  accountability: ShieldCheck,
  transparency: Eye,
  integrity: Handshake,
  participation: Users,
  inclusion: Accessibility,
  respect: HandHeart,
  sustainability: Sprout,
  professionalism: Award,
} as const

type Value = {
  key: string
  title: [string, string]
  body: [string, string]
}

type Props = { values: Value[]; lang: 'en' | 'ar' }

export default function ValuesGrid({ values, lang }: Props) {
  const i = lang === 'ar' ? 1 : 0

  return (
    <div className="values-grid">
      {values.map((v) => {
        const Icon = ICON_MAP[v.key as keyof typeof ICON_MAP] || Heart
        return (
          <article className="value-card" key={v.key}>
            <span className="value-icon">
              <Icon size={26} strokeWidth={1.7} />
            </span>
            <h3>{v.title[i]}</h3>
            <p>{v.body[i]}</p>
          </article>
        )
      })}
    </div>
  )
}