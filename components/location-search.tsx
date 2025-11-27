"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Search, MapPin, Loader2, X, History } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface LocationSearchProps {
  onSearch: (location: string) => void
  onUseMyLocation: () => void
  isLoading: boolean
  recentSearches: string[]
}

const popularCities = ["Delhi", "Beijing", "London", "New York", "Tokyo", "Los Angeles", "Mumbai", "Paris"]

export function LocationSearch({ onSearch, onUseMyLocation, isLoading, recentSearches }: LocationSearchProps) {
  const [query, setQuery] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      onSearch(query.trim())
      setIsFocused(false)
    }
  }

  const handleCityClick = (city: string) => {
    setQuery(city)
    onSearch(city)
    setIsFocused(false)
  }

  return (
    <div className="relative w-full max-w-md">
      <form onSubmit={handleSubmit}>
        <div
          className={cn(
            "flex items-center gap-2 glass rounded-xl px-4 py-3 transition-all duration-300",
            isFocused && "ring-2 ring-primary/50",
          )}
        >
          <Search className="w-5 h-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder="Search city..."
            className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground"
            disabled={isLoading}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {isLoading && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
        </div>
      </form>

      <Button
        variant="outline"
        size="sm"
        onClick={onUseMyLocation}
        disabled={isLoading}
        className="mt-3 w-full glass border-border/50 hover:bg-muted/50 bg-transparent"
      >
        <MapPin className="w-4 h-4 mr-2" />
        Use My Location
      </Button>

      {/* Dropdown suggestions */}
      {isFocused && (
        <div className="absolute top-full left-0 right-0 mt-2 glass-strong rounded-xl p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {recentSearches.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                <History className="w-3 h-3" />
                Recent Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {recentSearches.slice(0, 4).map((city) => (
                  <button
                    key={city}
                    onClick={() => handleCityClick(city)}
                    className="px-3 py-1.5 text-sm rounded-lg bg-muted/50 hover:bg-muted text-foreground transition-colors"
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Popular Cities</p>
            <div className="flex flex-wrap gap-2">
              {popularCities.map((city) => (
                <button
                  key={city}
                  onClick={() => handleCityClick(city)}
                  className="px-3 py-1.5 text-sm rounded-lg bg-muted/50 hover:bg-muted text-foreground transition-colors"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
