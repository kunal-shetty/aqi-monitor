# AQI Monitor

Live air quality for any city, with forecasts and advice on what to do about it.

**Live:** [aqi-monitoring-app.vercel.app](https://aqi-monitoring-app.vercel.app)

## Features

- Live AQI with pollutant and weather details
- 24-hour and 7-day forecasts
- Map view and city comparison
- Most polluted cities by country
- Health advice and activity suitability
- Export the AQI card as an image

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS, Leaflet, Chart.js

## Getting started

```bash
git clone https://github.com/kunal-shetty/aqi-monitoring-app.git
cd aqi-monitoring-app
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

| Path | Contents |
| --- | --- |
| `app/page.tsx` | Main screen |
| `components` | Gauge, forecast, map and advice |
| `lib/aqi-utils.ts` | AQI levels and advice |

## Data source

Air quality data comes from the [World Air Quality Index project](https://waqi.info).
