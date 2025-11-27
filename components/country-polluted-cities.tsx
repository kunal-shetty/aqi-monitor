"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Globe, Search, Loader2, AlertTriangle, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import { getAQICategory } from "@/lib/aqi-utils"

interface CityAQI {
  station: {
    name: string
    geo: [number, number]
  }
  aqi: string
  uid: number
}

interface CountryPollutedCitiesProps {
  onCitySelect?: (cityName: string) => void
}

const API_TOKEN = process.env.NEXT_PUBLIC_WAQI_TOKEN

const popularCountries = [
  { name: "India", code: "india" },
  { name: "China", code: "china" },
  { name: "USA", code: "usa" },
  { name: "UK", code: "uk" },
  { name: "Germany", code: "germany" },
  { name: "Japan", code: "japan" },
]

export function CountryPollutedCities({ onCitySelect }: CountryPollutedCitiesProps) {
  const [country, setCountry] = useState("")
  const [cities, setCities] = useState<CityAQI[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchedCountry, setSearchedCountry] = useState("")
  const [isOpen, setIsOpen] = useState(false)

  const fetchPollutedCities = useCallback(async (countryName: string) => {
    if (!countryName.trim()) return

    setIsLoading(true)
    setError(null)
    setCities([])
    setSearchedCountry(countryName)

    try {
      const response = await fetch(
        `https://api.waqi.info/search/?keyword=${encodeURIComponent(countryName)}&token=${API_TOKEN}`,
      )
      const data = await response.json()

      if (data.status === "ok" && data.data.length > 0) {
        // Filter and sort by AQI (highest first), take top 10
        const validCities = data.data
          .filter((city: CityAQI) => city.aqi !== "-" && !isNaN(Number(city.aqi)))
          .sort((a: CityAQI, b: CityAQI) => Number(b.aqi) - Number(a.aqi))
          .slice(0, 10)

        if (validCities.length === 0) {
          setError("No cities with AQI data found for this country")
        } else {
          setCities(validCities)
        }
      } else {
        setError("No cities found for this country. Try a different search term.")
      }
    } catch {
      setError("Failed to fetch data. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleSearch = () => {
    fetchPollutedCities(country)
  }

  const handleQuickSelect = (countryCode: string) => {
    setCountry(countryCode)
    fetchPollutedCities(countryCode)
  }

  const handleCityClick = (cityName: string) => {
    onCitySelect?.(cityName)
    setIsOpen(false)
  }

  const handleLocationClick = (e: React.MouseEvent, cityName: string) => {
    e.stopPropagation() // Prevent triggering the city selection
    const searchQuery = encodeURIComponent(cityName)
    window.open(`https://www.google.com/search?q=${searchQuery}`, "_blank")
  }

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return "#22c55e"
    if (aqi <= 100) return "#eab308"
    if (aqi <= 150) return "#f97316"
    if (aqi <= 200) return "#ef4444"
    if (aqi <= 300) return "#a855f7"
    return "#7f1d1d"
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="glass border-border/50 bg-transparent gap-2">
          <Globe className="w-4 h-4" />
          <span className="hidden sm:inline">Most Polluted Cities</span>
          <span className="sm:hidden">Rankings</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md bg-background/95 backdrop-blur-xl border-border/50 overflow-y-auto px-4 sm:px-6">
        <SheetHeader className="space-y-1 pb-4 border-b border-border/30 mb-6">
          <SheetTitle className="flex items-center gap-2 text-foreground text-xl font-bold">
            <Globe className="w-5 h-5 text-primary" />
            AQI Monitor
          </SheetTitle>
          <SheetDescription className="text-base font-medium text-foreground/80">
            Most Polluted Cities Ranking
          </SheetDescription>
          <p className="text-xs text-muted-foreground pt-1">
            Enter a country name to see its most polluted cities ranked by AQI
          </p>
        </SheetHeader>

        <div className="space-y-4">
          {/* Search input */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Enter country name..."
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-10 bg-muted/30 border-border/50"
              />
            </div>
            <Button onClick={handleSearch} disabled={isLoading || !country.trim()}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
            </Button>
          </div>

          {/* Quick select countries */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Quick select:</p>
            <div className="flex flex-wrap gap-2">
              {popularCountries.map((c) => (
                <Button
                  key={c.code}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickSelect(c.code)}
                  className={cn(
                    "text-xs bg-muted/30 border-border/50 hover:bg-muted/50",
                    searchedCountry.toLowerCase() === c.code && "bg-primary/20 border-primary/50",
                  )}
                >
                  {c.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Error state */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Loading state */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Fetching city data...</p>
            </div>
          )}

          {/* Results */}
          {!isLoading && cities.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-sm text-foreground">Top 10 Most Polluted in "{searchedCountry}"</h4>
              </div>
              <div className="space-y-2">
                {cities.map((city, index) => {
                  const aqi = Number(city.aqi)
                  const color = getAQIColor(aqi)
                  const category = getAQICategory(aqi)

                  return (
                    <button
                      key={city.uid}
                      onClick={() => handleCityClick(city.station.name)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200",
                        "bg-muted/30 hover:bg-muted/50 border border-transparent hover:border-border/50",
                        "text-left group",
                      )}
                    >
                      {/* Rank */}
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                        style={{ backgroundColor: `${color}20`, color }}
                      >
                        {index + 1}
                      </div>

                      {/* City info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm truncate group-hover:text-primary transition-colors">
                          {city.station.name}
                        </p>
                        <p className="text-xs text-muted-foreground">{category.label}</p>
                      </div>

                      {/* AQI value */}
                      <div className="text-right shrink-0">
                        <p className="font-bold text-lg tabular-nums" style={{ color }}>
                          {aqi}
                        </p>
                        <p className="text-[10px] text-muted-foreground">AQI</p>
                      </div>

                      <button
                        onClick={(e) => handleLocationClick(e, city.station.name)}
                        className="p-1.5 rounded-md hover:bg-muted/50 transition-colors shrink-0"
                        title="Search on Google"
                      >
                        <ExternalLink className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
                      </button>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !error && cities.length === 0 && !searchedCountry && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Globe className="w-12 h-12 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground text-sm">Search for a country to see its most polluted cities</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
