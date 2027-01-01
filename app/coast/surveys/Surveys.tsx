"use client";
import { useState } from "react";
import a from "../atlas.module.css";
import { Mark, Arrow } from "../Graphics";
import data from "./surveys.json";
import Tide from "./Tide";
import s from "./surveys.module.css";

const { periods, pairs, sites, release } = data;
const flightSource =
  "https://www.usgs.gov/data/point-clouds-san-franciscos-ocean-beach-collected-february-2016-2025-spanning-point-lobos-san";
const labels = ["Apr 1998 – Apr 2006", "Oct 1997 – Oct 2004"];
const same = pairs.filter((r) => r.offset_days === 0).length;
const earth = pairs.find((r) => r.scene === data.scene)!;
const colors = [
  ["w", "Water", "#22618a"],
  ["s", "Unvegetated", "#edc377"],
  ["v", "Vegetation", "#367254"],
  ["c", "Cloud or shadow", "#ae442e"],
  ["x", "Other", "#c7ced7"],
];
const camera = ["ocean", "funston", "sharp", "linda"];
const observations = [
  "Gold means little or no vegetation. Sand and pavement can share this label, so the width of the gold strip won’t tell you how wide the beach is.",
  "The green patches show vegetation. To track the bluff, we’d need to locate its upper edge in elevation surveys.",
  "Can you pick out the pier? A narrow structure can disappear when the software assigns one label to a whole square. Look for it in the camera view.",
  "The curved bay changes the direction the beach faces. Measuring straight across the map would cut the beach at different angles.",
];
function download(rows: Record<string, string | number>[], name: string) {
  const keys = Object.keys(rows[0]);
  const csv = [keys, ...rows.map((r) => keys.map((k) => r[k]))]
    .map((line) => line.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  link.download = "CivicIntel-" + name + ".csv";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function Choice({
  items,
  selected,
  set,
  label,
}: {
  items: string[];
  selected: number;
  set: (n: number) => void;
  label: string;
}) {
  return (
    <div className={s.pills} role="group" aria-label={label}>
      {items.map((item, i) => (
        <button key={item} aria-pressed={i === selected} onClick={() => set(i)}>
          {item}
        </button>
      ))}
    </div>
  );
}
function Chart() {
  const [id, set] = useState(0);
  const d = periods[id];
  return (
    <section className={s.hero} aria-labelledby="intro">
      <div>
        <div className={s.kicker}>
          Historical surveys <b>/</b> Ocean Beach, SF
        </div>
        <h1 id="intro">
          Can a beach grow <span>and erode?</span>
        </h1>
        <p className={s.lead} aria-live="polite">
          Yes. From {id === 0 ? "April 1998 to April 2006" : "October 1997 to October 2004"}, the
          shoreline moved <strong>{d.mean_m} meters toward the ocean</strong> on average. At one
          location it moved <em>{-d.min_m} meters inland.</em>
        </p>
        <p className={s.context}>
          If you’re deciding where to protect a road, the stretch beside it matters more than the
          beach average.
        </p>
        <details>
          <summary>What is accretion?</summary>
          <p>
            When sand builds up, the beach gains sediment. Scientists call that accretion. Waves can
            also carry sand away, causing erosion.
          </p>
          <a href="https://www.usgs.gov/glossary/coasts-glossary">USGS coastal glossary ↗</a>
        </details>
        <a className={a.inlineLink} style={{ marginTop: 16 }} href="#tide-test">
          <span className={a.under}>Try the tide experiment</span> ↓
        </a>
      </div>
      <div className={s.card}>
        <h2>How far did the shoreline move?</h2>
        <Choice label="Compare survey periods" items={labels} selected={id} set={set} />
        <div className={s.scale}>
          <span>← Inland</span>
          <span>Seaward →</span>
        </div>
        {(
          [
            ["Largest retreat", d.min_m],
            ["Beach average", d.mean_m],
            ["Largest advance", d.max_m],
          ] as const
        ).map(([name, n]) => (
          <div className={s.row} key={name}>
            <div>
              {name}
              <strong style={{ color: n < 0 ? "var(--rust-ink)" : "var(--cobalt)" }}>
                {n > 0 ? "+" : "−"}
                {Math.abs(n)} m
              </strong>
            </div>
            <div aria-hidden="true" className={s.track}>
              <i
                style={{
                  left: 50 + Math.min(0, n) + "%",
                  width: Math.abs(n) + "%",
                  background: n < 0 ? "var(--rust)" : "var(--cobalt)",
                }}
              />
            </div>
          </div>
        ))}
        <div className={s.ticks}>
          <span>−50 m</span>
          <span>0</span>
          <span>+50 m</span>
        </div>
        <p className={s.fine}>
          Each bar shows the total shift between two surveys. The largest changes occurred at
          different spots.
        </p>
        <div className={s.cite}>
          <a href={d.source}>USGS study · p. 14 ↗</a>
          <button onClick={() => download(periods, "shoreline-shifts")}>Both periods ↓ CSV</button>
        </div>
      </div>
    </section>
  );
}
function Experiment() {
  const [answer, set] = useState(-1);
  return (
    <section id="tide-test" className={s.two + " " + s.tideLayout}>
      <div>
        <div className={s.kicker}>
          Tide experiment <b>/</b> Illustration
        </div>
        <h2>Did the sand move?</h2>
        <p>Raise the tide. Watch the red dot move up the beach. The sand stays in place.</p>
      </div>
      <Tide />
      <div>
        <h3>Which mark should we compare across years?</h3>
        <Choice
          label="Choose a reference"
          items={["Today’s waterline", "A fixed height"]}
          selected={answer}
          set={set}
        />
        <div className={s.answer} role="status">
          {answer === -1
            ? "Try either answer to see why the choice matters."
            : answer === 0
              ? "Watch the red dot. The tide moves it even when no sand leaves the beach. Try the fixed height."
              : "Exactly. Find the spot where the beach crosses the same height each year. If the beach changes shape, that spot can move."}
        </div>
        <details>
          <summary>How USGS sets the height</summary>
          <p>
            Across {release.survey_count} Ocean Beach surveys from {release.first_year} to{" "}
            {release.last_year}, USGS mapped two lines. Local mean high water sits{" "}
            {release.mhw_m_navd88} m above the elevation reference called NAVD 88. Local mean sea
            level sits {release.msl_m_navd88} m above that reference. Switching between the two can
            make the shoreline appear to move.
          </p>
          <a href={release.source}>USGS shoreline data · 2004–2021 ↗</a>
        </details>
      </div>
    </section>
  );
}
function Pixels({ home }: { home: string }) {
  const [idx, set] = useState(0);
  const site = sites[idx];
  const grid = site.rows.join("");
  return (
    <section className={s.two} id="sites">
      <div>
        <div className={s.kicker}>
          Satellite view <b>/</b> October 26, 2023
        </div>
        <h2>What can a satellite see?</h2>
        <p>
          Each square covers 20 by 20 meters. The colors show what the software identified on one
          pass over the coast.
        </p>
        <Choice
          label="Choose a study site"
          items={sites.map((s) => s.name)}
          selected={idx}
          set={set}
        />
        <p className={s.answer} aria-live="polite">
          {observations[idx]}
        </p>
        <a
          className={a.inlineLink}
          style={{ marginBottom: 16 }}
          href={home + "coast/satellite?site=" + camera[idx]}
        >
          <span className={a.under}>Compare the image and its labels</span>
          <Arrow />
        </a>
        <a className={a.inlineLink} href={home + "coast/cameras?site=" + camera[idx]}>
          <span className={a.under}>Find cameras at {site.name}</span>
          <Arrow />
        </a>
      </div>
      <div className={s.card}>
        <div className={s.caps}>
          <strong>{site.name}</strong>
          <span>1 km × 1 km · N ↑</span>
        </div>
        <div className={s.map}>
          <svg
            role="img"
            aria-label={site.name + " land and water classes on October 26, 2023. North is up."}
            viewBox="0 0 50 50"
            shapeRendering="crispEdges"
          >
            {colors.map(([code, , fill]) => (
              <path
                key={code}
                fill={fill}
                d={
                  Array.from(grid, (c, i) =>
                    c === code ? "M" + (i % 50) + " " + Math.floor(i / 50) + "h1v1h-1Z" : "",
                  ).join("") || undefined
                }
              />
            ))}
          </svg>
          <div className={s.legend}>
            {colors.map(([code, label, color]) => (
              <div key={code}>
                <i style={{ background: color }} />
                {label}
                <b>{grid.split(code).length - 1}</b>
              </div>
            ))}
            <div>
              Total pixels<b>2,500</b>
            </div>
          </div>
        </div>
        <div className={s.fine}>
          Contains modified Copernicus Sentinel data (2023).{" "}
          <a href={earth.metadata}>Scene record ↗</a>
        </div>
      </div>
    </section>
  );
}
const fmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
function Archive() {
  const [filter, set] = useState(0);
  const [year, choose] = useState("");
  const rows = pairs.filter(
    (r) => Math.abs(r.offset_days) <= [0, 3, Infinity][filter] && r.flight_date.startsWith(year),
  );
  const years = Array.from(new Set(pairs.map((r) => r.flight_date.slice(0, 4))));
  return (
    <section id="records" className={s.archive}>
      <div className={s.kicker}>
        Survey archive <b>/</b> Point Lobos to Fort Funston
      </div>
      <h2>When did the dates line up?</h2>
      <p>
        USGS lists {pairs.length} flights from 2016 to 2025. On {same} of those dates, a satellite
        image passed our initial checks. Even on the same day, the tide can change between passes.
      </p>
      <div className={s.controls}>
        <Choice
          items={["Same day", "Within 3 days", "All flights"]}
          label="Satellite date difference"
          selected={filter}
          set={set}
        />
        <select aria-label="Flight year" value={year} onChange={(e) => choose(e.target.value)}>
          <option value="">All years</option>
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <button
          className={a.primary}
          disabled={!rows.length}
          onClick={() => download(rows, "flight-pairs")}
        >
          <span aria-live="polite">
            {rows.length} {rows.length === 1 ? "record" : "records"}
          </span>{" "}
          ↓ CSV
        </button>
      </div>
      <div className={s.table}>
        <table>
          <thead>
            <tr>
              <th>USGS flight</th>
              <th>Satellite pass</th>
              <th>Time apart</th>
              <th>Scene record</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.flight_date}>
                <td>{fmt.format(new Date(r.flight_date))}</td>
                <td>{fmt.format(new Date(r.date_utc))}</td>
                <td>
                  {r.offset_days === 0
                    ? "Same day"
                    : Math.abs(r.offset_days) +
                      (Math.abs(r.offset_days) === 1 ? " day " : " days ") +
                      (r.offset_days > 0 ? "later" : "earlier")}
                </td>
                <td>
                  <a href={r.metadata} aria-label={r.platform + " metadata for " + r.date_utc}>
                    {r.platform
                      .replace("landsat-", "Landsat ")
                      .replace("sentinel-2", "Sentinel-2")
                      .replace(/([abc])$/, (suffix) => suffix.toUpperCase())}{" "}
                    ↗
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p role="status">
            No flights match these filters.{" "}
            <button
              onClick={() => {
                choose("");
                set(2);
              }}
            >
              Show all flights
            </button>
          </p>
        )}
      </div>
      <div className={s.cite}>
        <a href={flightSource}>USGS · Flight dates ↗</a>
        <a
          href="#pairing"
          onClick={() => {
            const el = document.querySelector<HTMLDetailsElement>("#pairing");
            if (el) el.open = true;
          }}
        >
          How we paired dates ↓
        </a>
      </div>
    </section>
  );
}
export default function Surveys({ standalone = false }: { standalone?: boolean }) {
  const home = standalone ? "https://civicintel.world/" : "/";
  return (
    <div className={a.page + " " + s.root} id="top">
      <a className={a.skip} href="#story">
        Skip to study
      </a>
      <header className={a.header}>
        <div className={a.container + " " + s.head}>
          <a href={home} className={a.brand}>
            <Mark />
            Civic Intelligence Lab
          </a>
          <nav aria-label="Surveys">
            <a className={a.under} href={home + "coast/satellite"}>
              Satellite
            </a>
            <a className={a.under} href="#sites">
              Study sites
            </a>
            <a className={a.under} href="#records">
              Records
            </a>
            <a className={a.under} href="#methods">
              Sources
            </a>
          </nav>
          <a className={a.primary + " " + a.headerLaunch} href={home + "coast/cameras"}>
            Coastal cameras <Arrow />
          </a>
        </div>
      </header>
      <main id="story" className={a.container}>
        <Chart />
        <a className={a.inlineLink} style={{marginTop:24}} href={home+"coast/shoreline?site=ocean"}>
          <span className={a.under}>Compare seven California beaches</span><Arrow/>
        </a>
        <Experiment />
        <Pixels home={home} />
        <Archive />
        <section className={s.method} id="methods">
          <div className={s.kicker}>Sources and methods</div>
          <h2>What do the records tell us?</h2>
          <details open>
            <summary>Where did the numbers come from?</summary>
            <p>
              Patrick Barnard and his U.S. Geological Survey (USGS) team compared the mean high
              water line at Ocean Beach in two overlapping periods. The chart shows the average
              movement and the extremes they reported. The comparisons use different start and end
              dates. They cannot establish whether erosion is accelerating or how much climate
              change contributed.
            </p>
            <a href={periods[0].source}>
              USGS Open-File Report 2007–1217 · Long-term Change, printed p. 14 ↗
            </a>
          </details>
          <details id="pairing">
            <summary>How did we pair the dates?</summary>
            <p>
              We screened Landsat Tier 1 and Sentinel-2 scenes for up to 20% cloud cover across the
              whole image and coverage of four sample points. For each flight we chose the nearest
              qualifying UTC date, preferring the earlier date in a tie. We chose the least cloudy
              scene that day, then sorted ties by scene ID. The catalog snapshot ends December 2026.
            </p>
            <p>
              These are possible comparisons. We still need to check local clouds, flight coverage,
              survey times and tides. A flight over San Francisco cannot verify conditions at Sharp
              Park or Linda Mar in Pacifica.
            </p>
            <a href={pairs[0].usgs}>USGS flight data ↗</a> ·{" "}
            <a href="https://planetarycomputer.microsoft.com/api/stac/v1/collections/landsat-c2-l2">
              Landsat catalog ↗
            </a>{" "}
            ·{" "}
            <a href="https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a">
              Sentinel-2 catalog ↗
            </a>
          </details>
          <details>
            <summary>Can we measure erosion from these pixels?</summary>
            <p>
              One image can show where water was visible. Measuring change takes repeated
              observations with a consistent reference. The map groups the Sentinel-2 classification
              into water, vegetation, unvegetated surfaces, clouds and cloud shadows, and all
              remaining classes. A single pixel can contain both water and sand.
            </p>
            <a href="https://sentiwiki.copernicus.eu/web/s2-processing">
              Copernicus · Scene classification ↗
            </a>
          </details>
          <details>
            <summary>Do we have a full 20 years?</summary>
            <p>
              Our goal is 2006–2026. The 221-survey shoreline release ends in 2021. The separate
              flight archive contains 3D surface data through February 2025. We haven’t measured
              positions from those files or verified a continuous record through 2026.
            </p>
            <a href={release.source}>USGS · Ocean Beach shoreline release ↗</a>
          </details>
        </section>
      </main>
      <footer className={a.container + " " + s.cite}>
        <a href={home + "#coastal-costs"}>Who pays for coastal protection? →</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
