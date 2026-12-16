"use client";
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";
export default function ContactMap({
  lat,
  lon,
  ar,
}: {
  lat: number;
  lon: number;
  ar: boolean;
}) {
  const target = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const coords = lat + "," + lon;
  useEffect(() => {
    let stopped = false,
      map: import("leaflet").Map | undefined;
    const host = target.current;
    if (!host) return;
    void import("leaflet")
      .then((L) => {
        if (stopped) return;
        const point: [number, number] = [lat, lon];
        map = L.map(host, { scrollWheelZoom: false }).setView(point, 17);
        let loaded = false;
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
          referrerPolicy: "strict-origin-when-cross-origin",
        })
          .on("tileload", () => {
            loaded = true;
            if (!stopped) setFailed(false);
          })
          .on("tileerror", () => {
            if (!loaded && !stopped) setFailed(true);
          })
          .addTo(map);
        L.circle(point, {
          radius: 8,
          color: "#c0392b",
          fillOpacity: 0.18,
          weight: 1,
        }).addTo(map);
        const icon = L.divIcon({
          className: "officePin",
          html: "<span></span>",
          iconSize: [32, 40],
          iconAnchor: [16, 40],
          popupAnchor: [0, -40],
        });
        L.marker(point, { icon, title: "CAHD" })
          .addTo(map)
          .bindPopup(
            ar
              ? "CAHD · نياكورون ويست إكستنشن، المربع 3، جوبا"
              : "CAHD · Nyakuron West Extension, Block 3, Juba",
          );
      })
      .catch(() => {
        if (!stopped) setFailed(true);
      });
    return () => {
      stopped = true;
      map?.remove();
    };
  }, [ar, lat, lon]);
  return (
    <section className="office">
      <h2>{ar ? "موقعنا" : "Find us"}</h2>
      <div className="officeMap">
        <div
          ref={target}
          inert={failed}
          dir="ltr"
          className="contact-map-canvas"
          aria-label={ar ? "مكتب جوبا" : "CAHD Juba office"}
        />
        {failed && (
          <div className="mapFallback">
            <MapPin size={32} />
            <strong>{ar ? "مكتب جوبا" : "CAHD Juba office"}</strong>
            <p>
              {ar
                ? "نياكورون ويست إكستنشن، المربع 3، جوبا"
                : "Nyakuron West Extension, Block 3, Juba"}
            </p>
            <small>
              {ar
                ? "تعذّر عرض الخريطة. افتح الرابط أدناه."
                : "Map unavailable. Open the directions below."}
            </small>
          </div>
        )}
      </div>
      <p dir="ltr">
        {lat}, {lon}
      </p>
      <div className="actions">
        <a
          className="text-link"
          href={"https://www.google.com/maps/dir/?api=1&destination=" + coords}
        >
          {ar ? "الاتجاهات" : "Get directions"} ↗
        </a>
        <a
          className="text-link"
          href={
            "https://www.openstreetmap.org/?mlat=" +
            lat +
            "&mlon=" +
            lon +
            "#map=17/" +
            lat +
            "/" +
            lon
          }
        >
          {ar ? "عرض على خريطة الشارع المفتوحة" : "View on OpenStreetMap"} ↗
        </a>
      </div>
    </section>
  );
}
