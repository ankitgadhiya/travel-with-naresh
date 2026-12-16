"use client";

import { CloudSun, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const locations = [
  { city: "New York", country: "USA", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York", x: 25, y: 35, nudge: "north" },
  { city: "Toronto", country: "Canada", latitude: 43.6532, longitude: -79.3832, timezone: "America/Toronto", x: 21, y: 28, nudge: "west" },
  { city: "London", country: "UK", latitude: 51.5074, longitude: -0.1276, timezone: "Europe/London", x: 47, y: 27, nudge: "north" },
  { city: "Paris", country: "France", latitude: 48.8566, longitude: 2.3522, timezone: "Europe/Paris", x: 50, y: 34, nudge: "south" },
  { city: "Dubai", country: "UAE", latitude: 25.2048, longitude: 55.2708, timezone: "Asia/Dubai", x: 63, y: 48, nudge: "south" },
  { city: "Singapore", country: "Singapore", latitude: 1.3521, longitude: 103.8198, timezone: "Asia/Singapore", x: 75, y: 65, nudge: "south" },
  { city: "Hanoi", country: "Vietnam", latitude: 21.0278, longitude: 105.8342, timezone: "Asia/Bangkok", x: 77, y: 50, nudge: "north" },
  { city: "Bali", country: "Indonesia", latitude: -8.4095, longitude: 115.1889, timezone: "Asia/Makassar", x: 81, y: 72, nudge: "south" },
] as const;

type WeatherResult = {
  current?: { temperature_2m?: number; weather_code?: number };
};

function weatherLabel(code?: number) {
  if (code === undefined) return "Updating";
  if (code === 0) return "Clear";
  if ([1, 2, 3].includes(code)) return "Cloudy";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Storm";
  return "Mixed";
}

function localTime(timezone: string, now: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);
}

export function WorldWeatherMap() {
  const [weather, setWeather] = useState<WeatherResult[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [error, setError] = useState("");

  const weatherUrl = useMemo(() => {
    const latitude = locations.map((location) => location.latitude).join(",");
    const longitude = locations.map((location) => location.longitude).join(",");
    return `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`;
  }, []);

  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 30000);
    const controller = new AbortController();
    fetch(weatherUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
        return response.json() as Promise<WeatherResult[]>;
      })
      .then((data) => {
        setWeather(Array.isArray(data) ? data : [data]);
        setError("");
      })
      .catch((cause: Error) => {
        if (cause.name !== "AbortError") setError("Live weather is temporarily unavailable; local times remain current.");
      });
    return () => {
      controller.abort();
      window.clearInterval(clock);
    };
  }, [weatherUrl]);

  return (
    <div className="world-widget">
      <div className="world-map" aria-label="World map showing local time and weather for popular destinations">
        <svg className="world-map-shape" viewBox="0 0 1000 500" aria-hidden="true">
          <path d="M75 105 145 65l92 12 62 50-28 34-56 5-18 46-53 23-39-29-44-11-18-42Z" />
          <path d="m248 247 47 20 24 61-19 87-33 48-25-38 9-65-31-54Z" />
          <path d="m430 92 62-29 63 18 21 43-34 34-56-5-45 26-35-30Z" />
          <path d="m477 181 62-3 42 39 15 79-31 94-45 20-37-74-29-81Z" />
          <path d="m554 108 88-38 142 25 103 58-19 52-89 13-38 42-69-22-39-46-76-17Z" />
          <path d="m742 249 60-13 48 31-20 41-65 3-37-30Z" />
          <path d="m819 348 65-19 57 35-8 58-69 20-51-36Z" />
          <path d="m897 241 27-15 24 20-13 27-28-4Z" />
        </svg>
        <div className="world-map-grid" aria-hidden="true" />
        {locations.map((location, index) => {
          const current = weather[index]?.current;
          return (
            <div
              className={`map-pin map-pin-${location.nudge}`}
              key={location.city}
              style={{ left: `${location.x}%`, top: `${location.y}%` }}
            >
              <span className="map-pin-dot" />
              <div className="map-pin-label">
                <strong>{location.city}</strong>
                <span suppressHydrationWarning>{localTime(location.timezone, now)}</span>
                <small>
                  {current?.temperature_2m === undefined ? "—" : `${Math.round(current.temperature_2m)}°C`}
                  {" · "}
                  {weatherLabel(current?.weather_code)}
                </small>
              </div>
            </div>
          );
        })}
      </div>
      <div className="world-widget-meta">
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer"><CloudSun size={18} /> Weather data by Open-Meteo</a>
        <span><RefreshCw size={17} /> Local clocks refresh automatically</span>
        <span className="map-swipe-hint">Swipe the map to explore every destination</span>
        {error && <strong>{error}</strong>}
      </div>
    </div>
  );
}
