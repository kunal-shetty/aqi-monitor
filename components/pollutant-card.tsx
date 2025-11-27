"use client"

import type React from "react"

import { useState } from "react"
import { pollutantInfo } from "@/lib/aqi-utils"
import { cn } from "@/lib/utils"
import { Wind, Droplets, Cloud, Flame, Factory, Zap } from "lucide-react"

interface PollutantCardProps {
  type: string
  value: number
  index: number
}

const pollutantIcons: Record<string, React.ElementType> = {
  pm25: Droplets,
  pm10: Cloud,
  o3: Zap,
  no2: Factory,
  co: Flame,
  so2: Wind,
}

function getPollutantLevel(type: string, value: number): { level: string; color: string; percentage: number } {
  // Simplified thresholds based on common standards
  const thresholds: Record<string, number[]> = {
    pm25: [12, 35, 55, 150, 250],
    pm10: [54, 154, 254, 354, 424],
    o3: [54, 70, 85, 105, 200],
    no2: [53, 100, 360, 649, 1249],
    co: [4.4, 9.4, 12.4, 15.4, 30.4],
    so2: [35, 75, 185, 304, 604],
  }

  const levels = thresholds[type] || [50, 100, 150, 200, 300]
  const colors = ["#22c55e", "#eab308", "#f97316", "#ef4444", "#a855f7", "#7f1d1d"]
  const levelNames = ["Good", "Moderate", "Sensitive", "Unhealthy", "Very Unhealthy", "Hazardous"]

  let levelIndex = 0
  for (let i = 0; i < levels.length; i++) {
    if (value > levels[i]) levelIndex = i + 1
  }

  const maxValue = levels[levels.length - 1] * 1.5
  const percentage = Math.min((value / maxValue) * 100, 100)

  return {
    level: levelNames[levelIndex],
    color: colors[levelIndex],
    percentage,
  }
}

export function PollutantCard({ type, value, index }: PollutantCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const info = pollutantInfo[type]
  const Icon = pollutantIcons[type] || Wind
  const { level, color, percentage } = getPollutantLevel(type, value)

  if (!info) return null

  return (
    <div  
      className={cn(
        "glass rounded-xl p-3 sm:p-4 transition-all duration-300 cursor-pointer",
        "hover:scale-[1.02] hover:shadow-lg animate-in fade-in slide-in-from-bottom-4",
      )}
      style={{ animationDelay: `${index * 100}ms`, animationFillMode: "backwards" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-0 mb-3">
        <div className="flex items-center gap-2">
          <div
            className="p-1.5 sm:p-2 rounded-lg transition-colors duration-300"
            style={{ backgroundColor: `${color}20` }}
          >
            <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color }} />
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm sm:text-base">{info.name}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground hidden sm:block">{info.fullName}</p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="font-bold text-base sm:text-lg tabular-nums" style={{ color }}>
            {value.toFixed(1)}
            <span className="text-[10px] sm:text-xs text-muted-foreground ml-1">{info.unit}</span>
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 sm:h-1.5 bg-muted rounded-full overflow-hidden mb-2">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
            boxShadow: `0 0 8px ${color}`,
          }}
        />
      </div>

      <div className="flex justify-between items-center">
        <span className="text-[10px] sm:text-xs font-medium" style={{ color }}>
          {level}
        </span>
      </div>

      {/* Tooltip on hover */}
      {isHovered && (
        <div className="mt-3 pt-3 border-t border-border/50 animate-in fade-in duration-200">
          <p className="text-[10px] sm:text-xs text-muted-foreground">{info.description}</p>
        </div>
      )}
    </div>
  )
}
