"use client"

import { useMemo } from "react"
import { Area, AreaChart, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"
import type { AQIData } from "@/lib/aqi-utils"

interface ForecastChartProps {
  data: AQIData
}

export function ForecastChart({ data }: ForecastChartProps) {
  const chartData = useMemo(() => {
    const forecast = data.forecast?.daily
    if (!forecast?.pm25) return []

    return forecast.pm25.slice(0, 7).map((item) => ({
      day: new Date(item.day).toLocaleDateString("en-US", { weekday: "short" }),
      pm25: item.avg,
      pm10: forecast.pm10?.find((p) => p.day === item.day)?.avg || 0,
      o3: forecast.o3?.find((p) => p.day === item.day)?.avg || 0,
    }))
  }, [data])

  if (chartData.length === 0) {
    return (
      <div className="glass rounded-xl p-4 sm:p-5">
        <h3 className="text-base sm:text-lg font-semibold mb-4 text-foreground">7-Day Forecast</h3>
        <div className="h-[120px] sm:h-[160px] flex items-center justify-center text-muted-foreground text-sm">
          No forecast data available
        </div>
      </div>
    )
  }

  return (
    <div className="glass rounded-xl p-3 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0 mb-2 sm:mb-4">
        <h3 className="text-xs sm:text-lg font-semibold text-foreground">7-Day Forecast</h3>
        <div className="flex gap-3 sm:gap-4 text-[9px] sm:text-xs">
          <div className="flex items-center gap-1 sm:gap-1.5">
            <div className="w-1.5 h-1.5 sm:w-3 sm:h-3 rounded-full bg-chart-1" />
            <span className="text-muted-foreground">PM2.5</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <div className="w-1.5 h-1.5 sm:w-3 sm:h-3 rounded-full bg-chart-2" />
            <span className="text-muted-foreground">PM10</span>
          </div>
        </div>
      </div>

      <div className="h-[80px] sm:h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 2, right: 2, left: -35, bottom: 0 }}>
            <defs>
              <linearGradient id="pm25Gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.5} />
                <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="pm10Gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-chart-2)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-chart-2)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.3} />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }}
              interval={0}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }}
              width={35}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--color-popover)",
                border: "1px solid var(--color-border)",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                fontSize: "12px",
              }}
              labelStyle={{ color: "var(--color-foreground)" }}
              itemStyle={{ color: "var(--color-muted-foreground)" }}
            />
            <Area
              type="monotone"
              dataKey="pm25"
              stroke="var(--color-chart-1)"
              strokeWidth={2}
              fill="url(#pm25Gradient)"
              animationDuration={1500}
            />
            <Area
              type="monotone"
              dataKey="pm10"
              stroke="var(--color-chart-2)"
              strokeWidth={2}
              fill="url(#pm10Gradient)"
              animationDuration={1500}
              animationBegin={300}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
