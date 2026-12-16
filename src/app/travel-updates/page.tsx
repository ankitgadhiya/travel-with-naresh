import type { Metadata } from "next";
import { ArrowUpRight, Newspaper } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { WorldWeatherMap } from "@/components/world-weather-map";
import news from "@/data/travel-news.json";

export const metadata: Metadata = {
  title: "Travel News, World Time & Weather",
  description: "Daily travel and tourism headlines plus selectable live local time and weather for countries around the world.",
  alternates: { canonical: "/travel-updates" },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(value));
}

export default function TravelUpdatesPage() {
  return (
    <>
      <PageHero eyebrow="Travel intelligence" title="Travel News, Time & Weather" description="A practical daily view of international travel developments and current conditions across popular destinations." />
      <section className="section section-soft">
        <div className="shell">
          <div className="section-heading centered-wide">
            <p className="eyebrow">Live destination view</p>
            <h2>What time is it—and what is the weather like?</h2>
            <p>Select any country—including India, China, Malaysia and Australia—to view its local time and current weather, then confirm detailed forecasts before travelling.</p>
          </div>
          <WorldWeatherMap />
        </div>
      </section>
      <section className="section">
        <div className="shell">
          <div className="news-heading">
            <div className="section-heading">
              <p className="eyebrow">Refreshed daily</p>
              <h2>Travel & tourism headlines.</h2>
              <p>Headlines are automatically refreshed from established travel-industry and tourism sources. Follow the source link for the complete article and latest details.</p>
            </div>
            <span>Last refreshed {formatDate(news.generatedAt)}</span>
          </div>
          <div className="news-grid">
            {news.items.map((item) => (
              <article className="news-card" key={item.link}>
                <Newspaper />
                <p>{item.source} · {formatDate(item.published)}</p>
                <h3>{item.title}</h3>
                <a href={item.link} target="_blank" rel="noreferrer">Read at source <ArrowUpRight size={17} /></a>
              </article>
            ))}
          </div>
          <p className="news-disclaimer">Travel news is provided for general awareness. Always verify visas, entry requirements, schedules and operational notices with the relevant government, airline or service provider.</p>
        </div>
      </section>
    </>
  );
}
