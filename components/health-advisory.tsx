"use client"

import { getHealthRecommendation, getAQIColor, getAQICategory } from "@/lib/aqi-utils"
import { Check, ShieldAlert, Activity } from "lucide-react"
import { cn } from "@/lib/utils"

interface HealthAdvisoryProps {
  aqi: number
}

export function HealthAdvisory({ aqi }: HealthAdvisoryProps) {
  const recommendation = getHealthRecommendation(aqi)
  const color = getAQIColor(aqi)
  const category = getAQICategory(aqi)

  const isWarning = ["unhealthy", "very-unhealthy", "hazardous"].includes(category)
  const Icon = isWarning ? ShieldAlert : Activity

  return (
    <div
      className={cn("glass rounded-xl p-5 transition-all duration-500", isWarning && "animate-pulse-ring")}
      style={{
        borderColor: `${color}30`,
        background: `linear-gradient(135deg, ${color}10 0%, transparent 50%)`,
      }}
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="p-2 rounded-lg shrink-0" style={{ backgroundColor: `${color}20` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">{recommendation.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{recommendation.description}</p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Recommendations</p>
        <div className="grid gap-2">
          {recommendation.activities.map((activity, index) => (
            <div
              key={activity}
              className="flex items-center gap-2 text-sm text-foreground animate-in fade-in slide-in-from-left-2"
              style={{ animationDelay: `${index * 100}ms`, animationFillMode: "backwards" }}
            >
              <Check className="w-4 h-4 shrink-0" style={{ color }} />
              <span>{activity}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
