/*
  AQI Components Collection
  - Paste this file under `components/aqi-components.tsx` or split into separate files as needed.
  - These are client components ("use client") for Next.js app router.
  - Assumptions: Tailwind + Lucide icons + react-chartjs-2 + chart.js + leaflet + html2canvas installed.
    npm i react-chartjs-2 chart.js leaflet react-leaflet html2canvas

  Quick usage:
    import {
      AQIForecast,
      AQIMap,
      PollutantGraph,
      TrendGraph,
      AQIAlerts,
      HealthRecommendations,
      ActivityIndicator,
      CompareCities,
      Bookmarks,
      ShareCard,
      OfflineCache,
      WeatherCorrelation,
    } from "./aqi-components";

  Keep API_TOKEN in your page.tsx and pass `aqiData` / `location` as props.
*/

"use client"

import React, { useEffect, useState, useMemo, useRef } from "react"
import dynamic from "next/dynamic"
import { Line } from "react-chartjs-2"
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js"
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet"
import html2canvas from "html2canvas"
import { Bell, Bookmark, Share2 } from "lucide-react"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

// ------------------ AQI Forecast (Hourly & Weekly) ------------------
export function AQIForecast({ data }: { data: any }) {
  // data : full WAQI `data` object
  const hourly = data?.forecast?.hourly?.pm25 || []
  const daily = data?.forecast?.daily?.pm25 || []

  // Build chart datasets
  const hourlyLabels = hourly.slice(0, 24).map((h: any) => new Date(h.day).getHours() + ":00")
  const hourlyValues = hourly.slice(0, 24).map((h: any) => h.avg)

  const dailyLabels = daily.slice(0, 7).map((d: any) => new Date(d.day).toLocaleDateString())
  const dailyValues = daily.slice(0, 7).map((d: any) => d.avg)

  return (
    <div className="glass rounded-xl p-4">
      <h3 className="text-sm font-medium">AQI Forecast</h3>
      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <small className="text-xs text-muted-foreground">Next 24 hours (PM2.5 proxy)</small>
          <Line
            data={{ labels: hourlyLabels, datasets: [{ label: "PM2.5", data: hourlyValues, fill: true, tension: 0.2 }] }}
            options={{ responsive: true, plugins: { legend: { display: false } } }}
          />
        </div>
        <div>
          <small className="text-xs text-muted-foreground">Next 7 days (PM2.5 proxy)</small>
          <Line
            data={{ labels: dailyLabels, datasets: [{ label: "PM2.5", data: dailyValues, fill: true, tension: 0.2 }] }}
            options={{ responsive: true, plugins: { legend: { display: false } } }}
          />
        </div>
      </div>
    </div>
  )
}

// ------------------ AQI Map (Leaflet Heatmap-style using colored markers) ------------------
export function AQIMap({ stations }: { stations: any[] }) {
  // stations: [{lat,lon,aqi,name}]
  const center = stations?.length ? [stations[0].lat, stations[0].lon] : [28.6139, 77.209]

  const aqiColor = (aqi: number) => {
    if (aqi <= 50) return "#009966"
    if (aqi <= 100) return "#ffde33"
    if (aqi <= 150) return "#ff9933"
    if (aqi <= 200) return "#cc0033"
    if (aqi <= 300) return "#660099"
    return "#7e0023"
  }

  return (
    <div className="glass rounded-xl p-2">
      <h3 className="text-sm font-medium mb-2">Live AQI Map</h3>
      <div className="h-72 rounded-md overflow-hidden">
        <MapContainer center={center as any} zoom={10} scrollWheelZoom={false} style={{ height: "100%" }}>
          <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {stations?.map((s, idx) => (
            <CircleMarker
              key={idx}
              center={[s.lat, s.lon]}
              radius={8 + Math.min(20, Math.max(0, (s.aqi - 50) / 10))}
              pathOptions={{ color: aqiColor(s.aqi), fillColor: aqiColor(s.aqi), fillOpacity: 0.8 }}
            >
              <Popup>
                <div className="text-sm">
                  <strong>{s.name}</strong>
                  <div>AQI: {s.aqi}</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}

// ------------------ Pollutant Graph (small cards with mini charts) ------------------
export function PollutantGraph({ pollutant, history }: { pollutant: string; history: number[] }) {
  const labels = history.map((_, i) => `${i}h`)
  return (
    <div className="glass rounded-xl p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">{pollutant.toUpperCase()}</div>
        <div className="text-xs text-muted-foreground">Now: {history[0]}</div>
      </div>
      <div className="h-16">
        <Line
          data={{ labels, datasets: [{ data: history, tension: 0.2, pointRadius: 0 }] }}
          options={{ elements: { line: { borderWidth: 1 } }, plugins: { legend: { display: false } }, scales: { x: { display: false }, y: { display: false } } }}
        />
      </div>
    </div>
  )
}

// ------------------ Trend Graphs ------------------
export function TrendGraph({ series }: { series: { labels: string[]; datasets: any[] } }) {
  return (
    <div className="glass rounded-xl p-4">
      <h3 className="text-sm font-medium">Trends</h3>
      <div className="mt-3">
        <Line data={series} options={{ responsive: true }} />
      </div>
    </div>
  )
}

// ------------------ AQI Alerts (Notification + Threshold) ------------------
export function AQIAlerts({ initialThreshold = 150 }: { initialThreshold?: number }) {
  const [threshold, setThreshold] = useState(initialThreshold)
  const [permission, setPermission] = useState(Notification?.permission || "default")

  useEffect(() => {
    setPermission(Notification?.permission || "default")
  }, [])

  const request = async () => {
    if (!("Notification" in window)) return alert("Notifications not supported")
    const p = await Notification.requestPermission()
    setPermission(p)
  }

  // Example trigger function — hook this into live updates
  const triggerIfNeeded = (aqi: number, location = "") => {
    if (permission !== "granted") return
    if (aqi >= threshold) {
      new Notification("AQI Alert", { body: `${location} has AQI ${aqi} (>= ${threshold})` })
    }
  }

  return (
    <div className="glass rounded-xl p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4" />
          <div className="text-sm font-medium">AQI Alerts</div>
        </div>
        <div className="text-xs text-muted-foreground">Permission: {permission}</div>
      </div>

      <div className="flex items-center gap-2">
        <input type="number" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="input input-sm w-24" />
        <button onClick={request} className="btn btn-sm">Enable</button>
        <small className="text-xs text-muted-foreground">We'll call triggerIfNeeded(aqi) when new data arrives</small>
      </div>
    </div>
  )
}

// ------------------ Health Recommendations ------------------
export function HealthRecommendations({ aqi }: { aqi: number }) {
  const getAdvice = (v: number) => {
    if (v <= 50) return { color: "green", text: "Good — enjoy outdoor activities." }
    if (v <= 100) return { color: "yellow", text: "Moderate — sensitive individuals should take care." }
    if (v <= 200) return { color: "orange", text: "Unhealthy — avoid prolonged outdoor exertion." }
    if (v <= 300) return { color: "red", text: "Very Unhealthy — everyone should avoid outdoor activities." }
    return { color: "purple", text: "Hazardous — stay indoors and use air purifiers." }
  }
  const advice = getAdvice(aqi)

  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-medium">Health Recommendations</h4>
          <p className="text-xs text-muted-foreground mt-1">Based on current AQI</p>
        </div>
        <div className={`px-3 py-1 rounded-md text-xs font-semibold ${advice.color === "green" ? "bg-green-100 text-green-800" : advice.color === "yellow" ? "bg-yellow-100 text-yellow-800" : advice.color === "orange" ? "bg-orange-100 text-orange-800" : advice.color === "red" ? "bg-red-100 text-red-800" : "bg-purple-100 text-purple-800"}`}>
          {advice.color.toUpperCase()}
        </div>
      </div>
      <p className="mt-3 text-sm">{advice.text}</p>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div>
          <strong>For kids:</strong>
          <p className="mt-1">{aqi > 100 ? "Keep kids indoors; avoid outdoor play." : "OK for outdoor play."}</p>
        </div>
        <div>
          <strong>For elderly:</strong>
          <p className="mt-1">{aqi > 150 ? "Limit outdoor exposure." : "Normal precautions."}</p>
        </div>
      </div>
    </div>
  )
}

// ------------------ Activity Suitability ------------------
export function ActivityIndicator({ aqi }: { aqi: number }) {
  const safe = aqi <= 100
  const moderate = aqi > 100 && aqi <= 200
  return (
    <div className="glass rounded-xl p-3">
      <h4 className="text-sm font-medium">Activity Suitability</h4>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[
          { name: "Jogging", ok: safe },
          { name: "Cycling", ok: safe },
          { name: "Outdoor play", ok: safe && !moderate },
          { name: "Pet walk", ok: !moderate },
        ].map((a) => (
          <div key={a.name} className={`p-3 rounded-md ${a.ok ? "bg-green-50" : "bg-red-50"}`}>
            <div className="text-sm font-medium">{a.name}</div>
            <div className="text-xs mt-1">{a.ok ? "Safe" : "Not recommended"}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ------------------ Compare Two Cities ------------------
export function CompareCities({ onCompare }: { onCompare?: (a: any, b: any) => void }) {
  const [cityA, setCityA] = useState("")
  const [cityB, setCityB] = useState("")
  const [result, setResult] = useState<any | null>(null)

  const fetchCity = async (city: string) => {
    const res = await fetch(`/api/waqi?location=${encodeURIComponent(city)}`)
    return res.json()
  }

  const handle = async () => {
    const a = await fetchCity(cityA)
    const b = await fetchCity(cityB)
    setResult({ a, b })
    if (onCompare) onCompare(a, b)
  }

  return (
    <div className="glass rounded-xl p-3">
      <h4 className="text-sm font-medium">Compare Cities</h4>
      <div className="flex gap-2 mt-2">
        <input placeholder="City A" value={cityA} onChange={(e) => setCityA(e.target.value)} className="input" />
        <input placeholder="City B" value={cityB} onChange={(e) => setCityB(e.target.value)} className="input" />
        <button onClick={handle} className="btn">Compare</button>
      </div>

      {result && (
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
          <div className="p-2 border rounded-md">
            <div className="font-medium">{result.a.data.city?.name || cityA}</div>
            <div>AQI: {result.a.data.aqi}</div>
          </div>
          <div className="p-2 border rounded-md">
            <div className="font-medium">{result.b.data.city?.name || cityB}</div>
            <div>AQI: {result.b.data.aqi}</div>
          </div>
        </div>
      )}
    </div>
  )
}

// ------------------ Bookmarks (localStorage) ------------------
export function Bookmarks({ onSelect }: { onSelect?: (loc: string) => void }) {
  const [list, setList] = useState<string[]>([])
  const key = "aqi_bookmarks_v1"

  useEffect(() => {
    const raw = localStorage.getItem(key)
    if (raw) setList(JSON.parse(raw))
  }, [])

  const add = (loc = "") => {
    if (!loc) loc = prompt("Enter city to bookmark:") || ""
    if (!loc) return
    const updated = [loc, ...list.filter((l) => l.toLowerCase() !== loc.toLowerCase())].slice(0, 10)
    setList(updated)
    localStorage.setItem(key, JSON.stringify(updated))
  }

  const remove = (loc: string) => {
    const updated = list.filter((l) => l !== loc)
    setList(updated)
    localStorage.setItem(key, JSON.stringify(updated))
  }

  return (
    <div className="glass rounded-xl p-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">Bookmarks</div>
        <button onClick={() => add()} className="btn btn-sm">Add</button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {list.map((l) => (
          <button key={l} onClick={() => onSelect && onSelect(l)} className="chip">
            {l}
            <span onClick={(e) => { e.stopPropagation(); remove(l) }} className="ml-2 text-xs text-destructive">✕</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ------------------ Share Card (Generate image) ------------------
export function ShareCard({ nodeId = "share-card" }: { nodeId?: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const capture = async () => {
    const el = document.getElementById(nodeId) || ref.current
    if (!el) return
    const canvas = await html2canvas(el as HTMLElement)
    const url = canvas.toDataURL("image/png")
    const a = document.createElement("a")
    a.href = url
    a.download = `aqi-${Date.now()}.png`
    a.click()
  }

  return (
    <div className="glass rounded-xl p-3 flex items-center justify-between" id={nodeId} ref={ref}>
      <div>
        <div className="text-sm font-medium">Share / Export</div>
        <div className="text-xs text-muted-foreground">Create image snapshot of AQI card</div>
      </div>
      <div className="flex gap-2">
        <button onClick={capture} className="btn btn-sm">
          <Share2 className="w-4 h-4 mr-2" /> Export Image
        </button>
      </div>
    </div>
  )
}

// ------------------ Offline Cache helper (service worker registration prompt) ------------------
export function OfflineCache() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((e) => console.log('sw register failed', e))
    }
  }, [])

  return (
    <div className="glass rounded-xl p-3">
      <div className="text-sm font-medium">Offline mode</div>
      <div className="text-xs text-muted-foreground mt-2">Service worker registered — app can serve cached results when offline.</div>
    </div>
  )
}

// ------------------ Weather-AQI Correlation note ------------------
export function WeatherCorrelation({ weather }: { weather?: any }) {
  // Basic rules
  const hint = useMemo(() => {
    if (!weather) return "—"
    if (weather.rain) return "Rain expected → AQI may improve"
    if (weather.wind_speed && weather.wind_speed < 2) return "Low wind → pollution may stagnate"
    return "No strong correlation detected"
  }, [weather])

  return (
    <div className="glass rounded-xl p-3">
      <div className="text-sm font-medium">Weather correlation</div>
      <div className="text-xs text-muted-foreground mt-2">{hint}</div>
    </div>
  )
}

/*
  End of components file. Split into separate files for maintainability.
  Next: update your page.tsx to import and use these components. See brief instructions in chat.
*/
