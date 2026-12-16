import type { Metadata } from "next";
import { ArrowUpRight, Compass, Globe2, Languages, MapPinned, Plane, ShipWheel } from "lucide-react";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = {
  title: "Travel & Tourism Fun Facts",
  description: "Interesting facts about world travel, aviation, geography, time zones, passports and tourism.",
  alternates: { canonical: "/fun-facts" },
};

const facts = [
  { icon: Globe2, title: "Time zones are political as well as geographic", copy: "Time-zone borders frequently bend around countries and communities rather than following perfectly straight longitude lines.", source: "Timeanddate.com", href: "https://www.timeanddate.com/time/time-zones-interesting.html" },
  { icon: Plane, title: "Airport codes can outlive airport names", copy: "IATA’s familiar three-letter location codes may reflect a city, an older airport name or local history—which is why some are not immediately obvious.", source: "IATA", href: "https://www.iata.org/en/publications/directories/code-search/" },
  { icon: MapPinned, title: "The Schengen Area is not the same as the European Union", copy: "The two groups overlap, but they are not identical. Travellers should check the exact countries covered by their visa and itinerary.", source: "European Commission", href: "https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/schengen-area_en" },
  { icon: Compass, title: "Crossing the International Date Line can change the calendar day", copy: "Travelling west generally adds a day; travelling east generally subtracts one, although the line bends to avoid splitting territories.", source: "NOAA", href: "https://oceanservice.noaa.gov/facts/international-date-line.html" },
  { icon: Languages, title: "A machine-readable passport has a standardized data zone", copy: "The two lines of letters, numbers and chevrons on the identity page follow international standards that help border systems read travel documents.", source: "ICAO", href: "https://www.icao.int/publications/pages/publication.aspx?docnum=9303" },
  { icon: ShipWheel, title: "Tourism connects more than transport and hotels", copy: "The sector also supports culture, food, events, retail, local guides, heritage conservation and many small businesses.", source: "UN Tourism", href: "https://www.untourism.int/why-tourism" },
  { icon: Plane, title: "Eastward jet lag often feels harder", copy: "Human circadian rhythms typically adjust more easily to a longer day than a shorter one, so flying east can be more disruptive for many travellers.", source: "CDC", href: "https://wwwnc.cdc.gov/travel/page/jet-lag" },
  { icon: Globe2, title: "Weather seasons reverse across hemispheres", copy: "December is summer in much of Australia and New Zealand while it is winter across Europe and North America.", source: "NOAA", href: "https://www.noaa.gov/education/resource-collections/weather-atmosphere/seasons" },
  { icon: MapPinned, title: "A direct flight is not always nonstop", copy: "In airline terminology, a direct flight may keep the same flight number while making one or more stops; nonstop means no intermediate landing.", source: "U.S. DOT", href: "https://www.transportation.gov/airconsumer" },
  { icon: Compass, title: "Entry rules can depend on transit points", copy: "Even when the final destination has straightforward requirements, an airport transit visa or separate rule may apply during a connection.", source: "IATA Travel Centre", href: "https://www.iatatravelcentre.com/" },
  { icon: Languages, title: "Local date formats can reverse the month and day", copy: "A date written 06/07 may mean 6 July or June 7 depending on the country—one reason travel documents should use clearly written months.", source: "ISO", href: "https://www.iso.org/iso-8601-date-and-time-format.html" },
  { icon: ShipWheel, title: "Responsible tourism begins before departure", copy: "Learning local customs, reducing waste, respecting wildlife and supporting local businesses can improve both the visitor and host-community experience.", source: "UN Tourism", href: "https://www.untourism.int/sustainable-development" },
];

export default function FunFactsPage() {
  return (
    <>
      <PageHero eyebrow="Curious traveller" title="Travel & Tourism Fun Facts" description="Useful, surprising details that make the world of travel easier—and more interesting—to understand." />
      <section className="section section-soft">
        <div className="shell facts-grid">
          {facts.map(({ icon: Icon, title, copy, source, href }, index) => (
            <article className="fact-card" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <Icon />
              <h2>{title}</h2>
              <p>{copy}</p>
              <a href={href} target="_blank" rel="noreferrer">{source} <ArrowUpRight size={15} /></a>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
