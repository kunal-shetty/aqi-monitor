"use client"

import { Thermometer, Droplets, Wind, Gauge } from "lucide-react"
import type { AQIData } from "@/lib/aqi-utils"

interface WeatherCardProps {
  data: AQIData
}

export function WeatherCard({ data }: WeatherCardProps) {
  const { iaqi } = data

  const weatherItems = [
    {
      icon: Thermometer,
      label: "Temperature",
      value: iaqi.t?.v ?? "--",
      unit: "°C",
      color: "#f97316",
    },
    {
      icon: Droplets,
      label: "Humidity",
      value: iaqi.h?.v ?? "--",
      unit: "%",
      color: "#3b82f6",
    },
    {
      icon: Wind,
      label: "Wind",
      value: iaqi.w?.v ?? "--",
      unit: "m/s",
      color: "#8b5cf6",
    },
    {
      icon: Gauge,
      label: "Pressure",
      value: iaqi.p?.v ?? "--",
      unit: "hPa",
      color: "#22c55e",
    },
  ]

  return (
    <div className="glass rounded-xl p-4 sm:p-5">
      <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-foreground">Weather Conditions</h3>
      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        {weatherItems.map((item, index) => (
          <div
            key={item.label}
            className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg bg-muted/30 transition-all duration-300 hover:bg-muted/50 animate-in fade-in slide-in-from-left-4"
            style={{ animationDelay: `${index * 100}ms`, animationFillMode: "backwards" }}
          >
            <div className="p-1.5 sm:p-2 rounded-lg shrink-0" style={{ backgroundColor: `${item.color}20` }}>
              <item.icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: item.color }} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{item.label}</p>
              <p className="font-semibold text-foreground text-sm sm:text-base">
                {typeof item.value === "number" ? item.value.toFixed(1) : item.value}
                <span className="text-[10px] sm:text-xs text-muted-foreground ml-0.5 sm:ml-1">{item.unit}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
