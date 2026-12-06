'use client'

import { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'

// ⬇️ REPLACE WITH EXACT COORDINATES FROM GOOGLE MAPS
const LAT = 4.843864
const LNG = 31.574426
const ZOOM = 17

type Props = {
  lang?: 'en' | 'ar'
  lat?: number
  lng?: number
  label?: string
}

export default function ContactMap({ lang = 'en', lat = LAT, lng = LNG, label }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<unknown>(null)
  const ar = lang === 'ar'

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      const L = await import('leaflet')
      if (cancelled || !mapRef.current || mapInstanceRef.current) return

      const pinSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 44" width="32" height="44">
          <path fill="#c0392b" stroke="#7a1f14" stroke-width="1.5"
            d="M16 0C7.2 0 0 7.2 0 16c0 12 16 28 16 28s16-16 16-28C32 7.2 24.8 0 16 0z"/>
          <circle cx="16" cy="16" r="5" fill="#fff"/>
        </svg>`

      const icon = L.divIcon({
        html: pinSvg,
        className: 'cahd-pin',
        iconSize: [32, 44],
        iconAnchor: [16, 44],
        popupAnchor: [0, -40],
      })

      const map = L.map(mapRef.current, {
        center: [lat, lng],
        zoom: ZOOM,
        zoomControl: true,
        scrollWheelZoom: false,
      })
      mapInstanceRef.current = map

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map)

      L.circle([lat, lng], {
        radius: 8,
        color: '#c0392b',
        fillColor: '#c0392b',
        fillOpacity: 0.18,
        weight: 1,
      }).addTo(map)

      L.marker([lat, lng], { icon, title: label ?? 'CAHD' })
        .addTo(map)
        .bindPopup(
          `<strong>CAHD</strong><br/>${
            label ??
            (ar
              ? 'نياكورون ويست إكستنشن، مربع 3، جوبا'
              : 'Nyakuron West Extension, Block 3, Juba')
          }`
        )

      setTimeout(() => map.invalidateSize(), 200)
    })()

    return () => {
      cancelled = true
      const map = mapInstanceRef.current as { remove?: () => void } | null
      map?.remove?.()
      mapInstanceRef.current = null
    }
  }, [lat, lng, label, ar])

  return (
    <div className="contact-map-split">
      <div
        ref={mapRef}
        className="contact-map-canvas"
        role="img"
        aria-label={
          ar
            ? `خريطة موقع مكتب CAHD في جوبا عند الإحداثيات ${lat}, ${lng}`
            : `Map of the CAHD office in Juba at coordinates ${lat}, ${lng}`
        }
      />
      <div className="contact-map-actions">
        <a
          className="text-link"
          href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {ar ? 'احصل على الاتجاهات' : 'Get directions'}
        </a>
        <a
          className="text-link"
          href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${ZOOM}/${lat}/${lng}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {ar ? 'عرض على OpenStreetMap' : 'View on OpenStreetMap'}
        </a>
        <span className="contact-coords">
          {lat.toFixed(6)}, {lng.toFixed(6)}
        </span>
      </div>
    </div>
  )
}