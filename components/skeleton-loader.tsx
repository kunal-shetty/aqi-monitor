"use client"

export function SkeletonLoader() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header skeleton */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-muted rounded-lg animate-pulse" />
            <div className="h-4 w-64 bg-muted/50 rounded animate-pulse" />
          </div>
          <div className="h-12 w-full md:w-80 bg-muted rounded-xl animate-pulse" />
        </div>

        {/* Main content skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* AQI Gauge skeleton */}
          <div className="lg:col-span-1 glass rounded-xl p-6 flex flex-col items-center justify-center">
            <div className="w-64 h-64 rounded-full bg-muted/30 animate-pulse" />
          </div>

          {/* Right side skeleton */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pollutants skeleton */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="glass rounded-xl p-4 space-y-3">
                  <div className="flex justify-between">
                    <div className="h-10 w-10 rounded-lg bg-muted/50 animate-pulse" />
                    <div className="h-6 w-12 bg-muted/50 rounded animate-pulse" />
                  </div>
                  <div className="h-2 bg-muted/30 rounded-full animate-pulse" />
                </div>
              ))}
            </div>

            {/* Chart skeleton */}
            <div className="glass rounded-xl p-5">
              <div className="h-6 w-32 bg-muted/50 rounded animate-pulse mb-4" />
              <div className="h-48 bg-muted/20 rounded-lg animate-pulse" />
            </div>
          </div>
        </div>

        {/* Bottom row skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass rounded-xl p-5 space-y-4">
            <div className="h-6 w-40 bg-muted/50 rounded animate-pulse" />
            <div className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-20 bg-muted/30 rounded-lg animate-pulse" />
              ))}
            </div>
          </div>
          <div className="glass rounded-xl p-5 space-y-4">
            <div className="h-6 w-48 bg-muted/50 rounded animate-pulse" />
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-6 bg-muted/30 rounded animate-pulse" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
