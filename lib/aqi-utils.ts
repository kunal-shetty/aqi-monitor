export interface AQIData {
  aqi: number
  idx: number
  attributions: Array<{
    url: string
    name: string
  }>
  city: {
    geo: [number, number]
    name: string
    url: string
  }
  dominentpol: string
  iaqi: {
    co?: { v: number }
    h?: { v: number }
    no2?: { v: number }
    o3?: { v: number }
    p?: { v: number }
    pm10?: { v: number }
    pm25?: { v: number }
    so2?: { v: number }
    t?: { v: number }
    w?: { v: number }
    wg?: { v: number }
  }
  time: {
    s: string
    tz: string
    v: number
    iso: string
  }
  forecast?: {
    daily: {
      o3?: Array<{ avg: number; day: string; max: number; min: number }>
      pm10?: Array<{ avg: number; day: string; max: number; min: number }>
      pm25?: Array<{ avg: number; day: string; max: number; min: number }>
    }
  }
}

export interface AQIResponse {
  status: string
  data: AQIData
}

export type AQICategory = "good" | "moderate" | "sensitive" | "unhealthy" | "very-unhealthy" | "hazardous"

export function getAQICategory(aqi: number): AQICategory {
  if (aqi <= 50) return "good"
  if (aqi <= 100) return "moderate"
  if (aqi <= 150) return "sensitive"
  if (aqi <= 200) return "unhealthy"
  if (aqi <= 300) return "very-unhealthy"
  return "hazardous"
}

export function getAQIColor(aqi: number): string {
  const category = getAQICategory(aqi)
  const colors: Record<AQICategory, string> = {
    good: "#22c55e",
    moderate: "#eab308",
    sensitive: "#f97316",
    unhealthy: "#ef4444",
    "very-unhealthy": "#a855f7",
    hazardous: "#7f1d1d",
  }
  return colors[category]
}

export function getAQIGradient(aqi: number): string {
  const category = getAQICategory(aqi)
  const gradients: Record<AQICategory, string> = {
    good: "from-emerald-500/20 via-teal-500/10 to-cyan-500/5",
    moderate: "from-yellow-500/20 via-amber-500/10 to-orange-500/5",
    sensitive: "from-orange-500/20 via-orange-600/10 to-red-500/5",
    unhealthy: "from-red-500/20 via-red-600/10 to-rose-500/5",
    "very-unhealthy": "from-purple-500/20 via-purple-600/10 to-fuchsia-500/5",
    hazardous: "from-red-900/30 via-red-800/20 to-rose-900/10",
  }
  return gradients[category]
}

export function getAQILabel(aqi: number): string {
  const category = getAQICategory(aqi)
  const labels: Record<AQICategory, string> = {
    good: "Good",
    moderate: "Moderate",
    sensitive: "Unhealthy for Sensitive Groups",
    unhealthy: "Unhealthy",
    "very-unhealthy": "Very Unhealthy",
    hazardous: "Hazardous",
  }
  return labels[category]
}

export function getHealthRecommendation(aqi: number): { title: string; description: string; activities: string[] } {
  const category = getAQICategory(aqi)
  const recommendations: Record<AQICategory, { title: string; description: string; activities: string[] }> = {
    good: {
      title: "Air quality is satisfactory",
      description: "Air pollution poses little or no risk. Perfect conditions for outdoor activities.",
      activities: ["Outdoor jogging", "Cycling", "Hiking", "Sports activities"],
    },
    moderate: {
      title: "Air quality is acceptable",
      description: "Some pollutants may be a concern for a very small number of people who are unusually sensitive.",
      activities: ["Moderate outdoor activities", "Short walks", "Light exercise"],
    },
    sensitive: {
      title: "Some people may experience health effects",
      description:
        "Members of sensitive groups may experience health effects. General public is less likely to be affected.",
      activities: ["Reduce prolonged outdoor exertion", "Keep windows closed", "Use air purifiers"],
    },
    unhealthy: {
      title: "Health alert: Everyone may experience effects",
      description:
        "Everyone may begin to experience health effects. Members of sensitive groups may experience more serious effects.",
      activities: ["Avoid outdoor activities", "Wear N95 mask if outside", "Keep windows closed"],
    },
    "very-unhealthy": {
      title: "Health warnings of emergency conditions",
      description: "Health alert: everyone may experience more serious health effects.",
      activities: ["Stay indoors", "Use air purifiers", "Avoid all outdoor activities", "Wear N95 mask"],
    },
    hazardous: {
      title: "Health emergency",
      description: "Health warnings of emergency conditions. The entire population is more likely to be affected.",
      activities: [
        "Remain indoors",
        "Seal windows and doors",
        "Use air purifiers on max",
        "Seek medical attention if needed",
      ],
    },
  }
  return recommendations[category]
}

export const pollutantInfo: Record<string, { name: string; fullName: string; unit: string; description: string }> = {
  pm25: {
    name: "PM2.5",
    fullName: "Fine Particulate Matter",
    unit: "µg/m³",
    description: "Tiny particles that can penetrate deep into lungs and bloodstream.",
  },
  pm10: {
    name: "PM10",
    fullName: "Coarse Particulate Matter",
    unit: "µg/m³",
    description: "Inhalable particles that can affect breathing.",
  },
  o3: {
    name: "O₃",
    fullName: "Ozone",
    unit: "ppb",
    description: "Ground-level ozone that can trigger respiratory problems.",
  },
  no2: {
    name: "NO₂",
    fullName: "Nitrogen Dioxide",
    unit: "ppb",
    description: "Gas from vehicle emissions that irritates airways.",
  },
  co: {
    name: "CO",
    fullName: "Carbon Monoxide",
    unit: "ppm",
    description: "Colorless gas that reduces oxygen delivery to organs.",
  },
  so2: {
    name: "SO₂",
    fullName: "Sulfur Dioxide",
    unit: "ppb",
    description: "Gas from industrial processes that affects breathing.",
  },
}
