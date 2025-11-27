"use client"

import { useState, useEffect, useCallback } from "react"
import { RefreshCw, MapPin } from "lucide-react"
import { AQIGauge } from "@/components/aqi-gauge"
import { PollutantCard } from "@/components/pollutant-card"
import { WeatherCard } from "@/components/weather-card"
import { ForecastChart } from "@/components/forecast-chart"
import { HealthAdvisory } from "@/components/health-advisory"
import { LocationSearch } from "@/components/location-search"
import { ParticleBackground } from "@/components/particle-background"
import { SkeletonLoader } from "@/components/skeleton-loader"
import { CountryPollutedCities } from "@/components/country-polluted-cities"
import { Button } from "@/components/ui/button"
import { getAQIGradient } from "@/lib/aqi-utils"
import type { AQIData, AQIResponse } from "@/lib/aqi-utils"
import { cn } from "@/lib/utils"

const API_TOKEN = process.env.NEXT_PUBLIC_WAQI_TOKEN

export default function AQIApp() {
  const [aqiData, setAqiData] = useState<AQIData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentLocation, setCurrentLocation] = useState("Delhi")
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchAQIData = useCallback(async (location: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`https://api.waqi.info/feed/${encodeURIComponent(location)}/?token=${API_TOKEN}`)
      const data: AQIResponse = await response.json()

      if (data.status === "ok") {
        setAqiData(data.data)
        setCurrentLocation(data.data.city.name)

        // Update recent searches
        setRecentSearches((prev) => {
          const updated = [location, ...prev.filter((s) => s.toLowerCase() !== location.toLowerCase())]
          return updated.slice(0, 5)
        })
      } else {
        setError("Unable to fetch air quality data for this location")
      }
    } catch (err) {
      setError("Failed to connect to the air quality service")
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleSearch = (location: string) => {
    fetchAQIData(location)
  }

  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          fetchAQIData(`geo:${latitude};${longitude}`)
        },
        () => {
          setError("Unable to get your location. Please search manually.")
        },
      )
    } else {
      setError("Geolocation is not supported by your browser")
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await fetchAQIData(currentLocation)
    setIsRefreshing(false)
  }

  useEffect(() => {
    fetchAQIData("Delhi")
  }, [fetchAQIData])

  if (isLoading && !aqiData) {
    return <SkeletonLoader />
  }

  const pollutants = aqiData?.iaqi
    ? Object.entries(aqiData.iaqi)
        .filter(([key]) => ["pm25", "pm10", "o3", "no2", "co", "so2"].includes(key))
        .map(([key, value]) => ({ type: key, value: value.v }))
    : []

  const gradientClass = aqiData ? getAQIGradient(aqiData.aqi) : ""

  return (
    <div
      className={cn("min-h-screen bg-background transition-all duration-1000", `bg-gradient-to-br ${gradientClass}`)}
    >
      {/* Particle background effect */}
      {aqiData && <ParticleBackground aqi={aqiData.aqi} />}

      <div className="relative z-10 p-3 sm:p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
          {/* Header */}
          <header className="flex flex-col gap-3 sm:gap-4">
            <div className="flex items-center justify-between">
              <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2">
                  <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    AQI Monitor
                  </span>
                </h1>
                {aqiData && (
                  <div className="flex items-center gap-1.5 sm:gap-2 text-muted-foreground mt-1 text-xs sm:text-sm">
                    <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="truncate max-w-[150px] sm:max-w-none">{currentLocation}</span>
                    <span className="hidden sm:inline text-xs">
                      • Updated {new Date(aqiData.time.iso).toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>

              <CountryPollutedCities onCitySelect={handleSearch} />
            </div>

            {/* Search row */}
            <div className="flex items-center gap-2 sm:gap-3 w-full animate-in fade-in slide-in-from-right-4 duration-500">
              <LocationSearch
                onSearch={handleSearch}
                onUseMyLocation={handleUseMyLocation}
                isLoading={isLoading}
                recentSearches={recentSearches}
              />
              <Button
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="shrink-0 glass border-border/50 bg-transparent h-9 w-9 sm:h-10 sm:w-10"
              >
                <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
              </Button>
            </div>
          </header>

          {/* Error state */}
          {error && (
            <div className="glass rounded-xl p-3 sm:p-4 border-destructive/50 bg-destructive/10 animate-in fade-in duration-300">
              <p className="text-destructive font-medium text-sm sm:text-base">{error}</p>
            </div>
          )}

          {/* Main content */}
          {aqiData && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* AQI Gauge - Left side */}
                <div className="lg:col-span-1 glass rounded-xl p-4 sm:p-6 flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-500">
                  <AQIGauge value={aqiData.aqi} />
                  <p className="text-xs sm:text-sm text-muted-foreground mt-3 sm:mt-4 text-center">
                    Dominant Pollutant:{" "}
                    <span className="text-foreground font-medium uppercase">{aqiData.dominentpol}</span>
                  </p>
                </div>

                {/* Right side content */}
                <div className="lg:col-span-2 space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4">
                    {pollutants.map((pollutant, index) => (
                      <PollutantCard key={pollutant.type} type={pollutant.type} value={pollutant.value} index={index} />
                    ))}
                  </div>

                  {/* Forecast chart */}
                  <ForecastChart data={aqiData} />
                </div>
              </div>

              {/* Bottom row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <WeatherCard data={aqiData} />
                <HealthAdvisory aqi={aqiData.aqi} />
              </div>

              {/* Attribution */}
              {aqiData.attributions && aqiData.attributions.length > 0 && (
                <footer className="text-center text-[10px] sm:text-xs text-muted-foreground pt-4 border-t border-border/30">
                  <p>Data provided by:</p>
                  <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mt-1">
                    {aqiData.attributions.map((attr, index) => (
                      <a
                        key={index}
                        href={attr.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-foreground transition-colors underline-offset-2 hover:underline"
                      >
                        {attr.name}
                      </a>
                    ))}
                  </div>
                </footer>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
