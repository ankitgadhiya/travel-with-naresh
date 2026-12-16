"use client";

import { CloudSun, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import WorldMap from "react-svg-worldmap";

const locations = [
  { city: "New York", country: "USA", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York", x: 29.4, y: 37.6, nudge: "south" },
  { city: "Toronto", country: "Canada", latitude: 43.6532, longitude: -79.3832, timezone: "America/Toronto", x: 28, y: 35.1, nudge: "west" },
  { city: "London", country: "UK", latitude: 51.5074, longitude: -0.1276, timezone: "Europe/London", x: 50, y: 33.5, nudge: "north" },
  { city: "Paris", country: "France", latitude: 48.8566, longitude: 2.3522, timezone: "Europe/Paris", x: 50.7, y: 34.4, nudge: "south" },
  { city: "Dubai", country: "UAE", latitude: 25.2048, longitude: 55.2708, timezone: "Asia/Dubai", x: 65.4, y: 42.8, nudge: "south" },
  { city: "Singapore", country: "Singapore", latitude: 1.3521, longitude: 103.8198, timezone: "Asia/Singapore", x: 78.8, y: 49.6, nudge: "west" },
  { city: "Hanoi", country: "Vietnam", latitude: 21.0278, longitude: 105.8342, timezone: "Asia/Bangkok", x: 79.4, y: 43.9, nudge: "north" },
  { city: "Bali", country: "Indonesia", latitude: -8.4095, longitude: 115.1889, timezone: "Asia/Makassar", x: 82, y: 52.3, nudge: "east" },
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
        <div className="world-map-countries" aria-hidden="true">
          <WorldMap
            data={[]}
            size="responsive"
            projection="mercator"
            backgroundColor="transparent"
            borderColor="rgba(255,255,255,.28)"
            frame={false}
            showAntarctica
            styleFunction={() => ({
              fill: "rgba(237,247,246,.24)",
              stroke: "rgba(255,255,255,.28)",
              strokeWidth: 0.6,
            })}
          />
        </div>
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
        <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Map data: Natural Earth</a>
        <span><RefreshCw size={17} /> Local clocks refresh automatically</span>
        <span className="map-swipe-hint">Swipe the map to explore every destination</span>
        {error && <strong>{error}</strong>}
      </div>
    </div>
  );
}
