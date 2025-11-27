"use client"

import { useEffect, useState } from "react"
import { getAQIColor, getAQILabel } from "@/lib/aqi-utils"

interface AQIGaugeProps {
  value: number
  size?: number
}

export function AQIGauge({ value, size = 280 }: AQIGaugeProps) {
  const [animatedValue, setAnimatedValue] = useState(0)
  const [mounted, setMounted] = useState(false)

  const strokeWidth = 12
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI

  // AQI categories: 0-50 (Good), 51-100 (Moderate), 101-150 (USG), 151-200 (Unhealthy), 201-300 (Very Unhealthy), 301-500 (Hazardous)
  // Each category takes ~16.67% of the gauge (100% / 6 categories)
  const getProgressFromAQI = (aqi: number): number => {
    if (aqi <= 50) return (aqi / 50) * 0.167 // 0-16.7%
    if (aqi <= 100) return 0.167 + ((aqi - 50) / 50) * 0.167 // 16.7-33.3%
    if (aqi <= 150) return 0.333 + ((aqi - 100) / 50) * 0.167 // 33.3-50%
    if (aqi <= 200) return 0.5 + ((aqi - 150) / 50) * 0.167 // 50-66.7%
    if (aqi <= 300) return 0.667 + ((aqi - 200) / 100) * 0.167 // 66.7-83.3%
    return 0.833 + ((Math.min(aqi, 500) - 300) / 200) * 0.167 // 83.3-100%
  }

  const progress = getProgressFromAQI(animatedValue)
  const offset = circumference - progress * circumference
  const color = getAQIColor(value)
  const label = getAQILabel(value)

  useEffect(() => {
    setMounted(true)
    const duration = 1500
    const steps = 60
    const increment = value / steps
    let current = 0

    const timer = setInterval(() => {
      current += increment
      if (current >= value) {
        setAnimatedValue(value)
        clearInterval(timer)
      } else {
        setAnimatedValue(Math.floor(current))
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [value])

  if (!mounted) return null

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Pulsing background ring */}
      <div
        className="absolute rounded-full animate-pulse-ring"
        style={{
          width: size + 40,
          height: size + 40,
          background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`,
        }}
      />

      <svg width={size} height={size} className="transform -rotate-90 drop-shadow-lg">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/30"
        />

        {/* Gradient definition */}
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0.8" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          filter="url(#glow)"
          className="transition-all duration-300"
        />
      </svg>

      {/* Center content */}
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-6xl font-bold tabular-nums transition-colors duration-500" style={{ color }}>
          {animatedValue}
        </span>
        <span className="text-sm text-muted-foreground mt-1">AQI</span>
        <span
          className="text-sm font-medium mt-2 px-3 py-1 rounded-full transition-colors duration-500"
          style={{
            backgroundColor: `${color}20`,
            color,
          }}
        >
          {label}
        </span>
      </div>
    </div>
  )
}
