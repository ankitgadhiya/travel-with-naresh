"use client";

import { CloudSun, LoaderCircle, MapPin, MousePointerClick, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import WorldMap from "react-svg-worldmap";
import countryLocations from "@/data/country-locations.json";

type GeocodingResult = {
  results?: {
    latitude: number;
    longitude: number;
  }[];
};

type WeatherResult = {
  timezone?: string;
  current?: { temperature_2m?: number; weather_code?: number };
};

type CountryWeather = {
  code: string;
  name: string;
  capital: string;
  timezone: string;
  current?: WeatherResult["current"];
};

const countryByCode = new Map(
  countryLocations.map((country) => [country.code.toUpperCase(), country]),
);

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
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);
}

export function WorldWeatherMap() {
  const [selectedCode, setSelectedCode] = useState("IN");
  const [selected, setSelected] = useState<CountryWeather | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);

  const loadCountry = useCallback(async (countryCode: string, countryName: string) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const code = countryCode.toUpperCase();

    setSelectedCode(code);
    setLoading(true);
    setError("");

    try {
      const country = countryByCode.get(code);
      if (!country) throw new Error("No representative location is available");

      let latitude = country.latitude;
      let longitude = country.longitude;

      if (country.capital) {
        try {
          const geocodingResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(country.capital)}&count=1&language=en&format=json&countryCode=${encodeURIComponent(code)}`,
            { signal: controller.signal },
          );
          if (geocodingResponse.ok) {
            const geocoding = await geocodingResponse.json() as GeocodingResult;
            const capitalLocation = geocoding.results?.[0];
            if (capitalLocation) {
              latitude = capitalLocation.latitude;
              longitude = capitalLocation.longitude;
            }
          }
        } catch (cause) {
          if (cause instanceof Error && cause.name === "AbortError") throw cause;
        }
      }

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`,
        { signal: controller.signal },
      );
      if (!weatherResponse.ok) throw new Error(`Weather service returned ${weatherResponse.status}`);

      const weather = await weatherResponse.json() as WeatherResult;
      if (!weather.timezone) throw new Error("No local time zone is available");

      setSelected({
        code,
        name: country.name,
        capital: country.capital || "Representative location",
        timezone: weather.timezone,
        current: weather.current,
      });
    } catch (cause) {
      if (cause instanceof Error && cause.name === "AbortError") return;
      setError(`Live details for ${countryName} are temporarily unavailable. Please select another country or try again.`);
    } finally {
      if (request.current === controller) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 30000);
    const initialLoad = window.setTimeout(() => {
      void loadCountry("IN", "India");
    }, 0);

    return () => {
      request.current?.abort();
      window.clearTimeout(initialLoad);
      window.clearInterval(clock);
    };
  }, [loadCountry]);

  return (
    <div className="world-widget">
      <div className="world-map" aria-label="Interactive world map with selectable live local time and weather for every country">
        <div className="world-map-countries">
          <WorldMap
            data={[]}
            size="responsive"
            projection="mercator"
            backgroundColor="transparent"
            borderColor="rgba(255,255,255,.28)"
            frame={false}
            showAntarctica
            zoom={{ maxScale: 6, showCountryLabels: false }}
            styleFunction={({ countryCode }) => ({
              cursor: "pointer",
              fill: countryCode.toUpperCase() === selectedCode ? "#f06449" : "rgba(237,247,246,.24)",
              stroke: countryCode.toUpperCase() === selectedCode ? "#ffffff" : "rgba(255,255,255,.28)",
              strokeWidth: countryCode.toUpperCase() === selectedCode ? 1.4 : 0.6,
              transition: "fill 160ms ease, stroke 160ms ease",
            })}
            tooltipTextFunction={({ countryName }) => `Select ${countryName} for live time and weather`}
            onClickFunction={({ countryCode, countryName }) => {
              void loadCountry(countryCode, countryName);
            }}
          />
        </div>
        <div className="world-map-grid" aria-hidden="true" />
        <div className="world-map-instruction">
          <MousePointerClick size={18} />
          Select any country
        </div>
        <section className="country-weather-panel" aria-live="polite" aria-busy={loading}>
          {loading ? (
            <div className="country-weather-loading">
              <LoaderCircle size={24} />
              <span>Loading live country details...</span>
            </div>
          ) : error ? (
            <p className="country-weather-error">{error}</p>
          ) : selected ? (
            <>
              <p>Selected country</p>
              <h3>{selected.name}</h3>
              <span><MapPin size={16} /> {selected.capital}</span>
              <strong suppressHydrationWarning>{localTime(selected.timezone, now)}</strong>
              <small>
                {selected.current?.temperature_2m === undefined ? "—" : `${Math.round(selected.current.temperature_2m)}°C`}
                {" · "}
                {weatherLabel(selected.current?.weather_code)}
              </small>
            </>
          ) : null}
        </section>
      </div>
      <div className="world-widget-meta">
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer"><CloudSun size={18} /> Weather by Open-Meteo</a>
        <a href="https://github.com/mledoze/countries" target="_blank" rel="noreferrer">Country data: world-countries</a>
        <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Map: Natural Earth</a>
        <span><RefreshCw size={17} /> Local clock refreshes automatically</span>
        <span className="map-swipe-hint">Swipe the map, then tap any country</span>
      </div>
    </div>
  );
}
