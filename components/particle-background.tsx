"use client"

import { useEffect, useState } from "react"
import { getAQICategory } from "@/lib/aqi-utils"

interface ParticleBackgroundProps {
  aqi: number
}

export function ParticleBackground({ aqi }: ParticleBackgroundProps) {
  const [particles, setParticles] = useState<
    Array<{ id: number; x: number; size: number; duration: number; delay: number }>
  >([])

  const category = getAQICategory(aqi)

  // More particles for worse air quality
  const particleCount = {
    good: 5,
    moderate: 10,
    sensitive: 20,
    unhealthy: 35,
    "very-unhealthy": 50,
    hazardous: 70,
  }[category]

  useEffect(() => {
    const newParticles = Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 20 + 15,
      delay: Math.random() * 10,
    }))
    setParticles(newParticles)
  }, [particleCount])

  const particleColor = {
    good: "bg-emerald-500/20",
    moderate: "bg-yellow-500/30",
    sensitive: "bg-orange-500/30",
    unhealthy: "bg-red-500/30",
    "very-unhealthy": "bg-purple-500/30",
    hazardous: "bg-red-900/40",
  }[category]

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`absolute rounded-full ${particleColor} animate-particle`}
          style={{
            left: `${particle.x}%`,
            width: particle.size,
            height: particle.size,
            animationDuration: `${particle.duration}s`,
            animationDelay: `${particle.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
