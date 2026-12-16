import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const outputPath = resolve("src/data/travel-news.json");
const feeds = [
  { name: "ET TravelWorld", url: "https://travel.economictimes.indiatimes.com/rss/topstories" },
  { name: "UN Tourism", url: "https://www.untourism.int/rss.xml" },
  { name: "eTurboNews", url: "https://eturbonews.com/feed/" },
];

function decodeXml(value) {
  return value
    .replaceAll("<![CDATA[", "")
    .replaceAll("]]>", "")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#039;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .trim();
}

function tag(item, name) {
  const match = item.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, "i"));
  return match ? decodeXml(match[1]) : "";
}

function parseFeed(xml, source) {
  return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)]
    .map((match) => {
      const item = match[1];
      const title = tag(item, "title").replace(/<[^>]+>/g, "").trim();
      const link = tag(item, "link").replace(/<[^>]+>/g, "").trim();
      const published = tag(item, "pubDate");
      if (!title || !link || !published || Number.isNaN(Date.parse(published))) return null;
      return { title, link, source, published: new Date(published).toISOString() };
    })
    .filter(Boolean)
    .slice(0, 5);
}

async function loadExisting() {
  try {
    return JSON.parse(await readFile(outputPath, "utf8"));
  } catch {
    return null;
  }
}

const results = await Promise.allSettled(
  feeds.map(async (feed) => {
    const response = await fetch(feed.url, {
      headers: { "user-agent": "TravelWithNaresh/1.0 (+https://travelwithnaresh.com)" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`${feed.name} returned ${response.status}`);
    return parseFeed(await response.text(), feed.name);
  }),
);

for (const [index, result] of results.entries()) {
  if (result.status === "rejected") console.warn(`Unable to refresh ${feeds[index].name}: ${result.reason}`);
}

const items = results
  .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
  .sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
  .filter((item, index, all) => all.findIndex((candidate) => candidate.link === item.link) === index)
  .slice(0, 15);

const existing = await loadExisting();
if (!items.length && existing?.items?.length) {
  console.warn("All news sources failed; retaining the last successful news snapshot.");
  process.exit(0);
}
if (!items.length) throw new Error("No travel news could be retrieved and no previous snapshot exists.");

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(
  outputPath,
  `${JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 2)}\n`,
  "utf8",
);
console.log(`Saved ${items.length} travel headlines to ${outputPath}`);
