"use client";
import { useState } from "react";
import a from "../atlas.module.css";
import CoastHeader from "../CoastHeader";
import { images } from "../satellite/tiles";
import { Arrow } from "../Graphics";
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
  ["c", "Cloud/shadow", "#ae442e"],
  ["x", "Other", "#c7ced7"],
];
const camera = ["ocean", "funston", "sharp", "linda"] as const;
const observations = [
  "Look at the gold strip along the water. Now follow it inland. Sand and pavement both count as unvegetated, so the strip can’t tell us the beach width.",
  "Green marks vegetation. To track the bluff, we’d need elevation surveys that locate its upper edge.",
  "Can you find the pier? A narrow structure can disappear when the software assigns one label to a whole square.",
  "The bay curves. A line drawn straight across this image would meet the beach at a different angle at each end.",
];
function Icon({ name }: { name: "external" | "down" | "up" | "download" | "split" }) {
  const paths = {
    external: "M13 4h7v7m0-7L9 15M9 5H4v15h15v-5",
    down: "M12 3v17m-7-7 7 7 7-7",
    up: "M12 21V4m-7 7 7-7 7 7",
    download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
    split: "m8 7-5 5 5 5m8-10 5 5-5 5",
  };
  return (
    <svg
      className={s.icon}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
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
function Chart({ home }: { home: string }) {
  const [id, set] = useState(0);
  const d = periods[id];
  return (
    <section className={s.hero} aria-labelledby="intro">
      <div>
        <div className={s.kicker}>USGS · Ocean Beach surveys</div>
        <h1 id="intro">Can a beach grow and erode?</h1>
        <p className={s.lead} aria-live="polite">
          From <time dateTime={d.start_month}>{id === 0 ? "April 1998" : "October 1997"}</time> to{" "}
          <time dateTime={d.end_month}>{id === 0 ? "April 2006" : "October 2004"}</time>, the
          shoreline moved <strong>{d.mean_m} m</strong> seaward on average. At one spot, it
          retreated <em>{-d.min_m} m</em>.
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
          <a href="https://www.usgs.gov/glossary/coasts-glossary">
            USGS coastal glossary <Icon name="external" />
          </a>
        </details>
        <div className={s.links}>
          <a className={a.inlineLink} href="#tide-test">
            <span className={a.under}>Try the tide experiment</span>
            <Icon name="down" />
          </a>
          <a className={a.inlineLink} href={home + "coast/shoreline?site=ocean"}>
            <span className={a.under}>Compare seven California beaches</span>
            <Arrow />
          </a>
        </div>
      </div>
      <div className={s.card}>
        <h2>How far did the shoreline move?</h2>
        <Choice label="Compare survey periods" items={labels} selected={id} set={set} />
        <div className={s.scale}>
          <span>
            <span className={s.reverse}>
              <Arrow />
            </span>{" "}
            Inland
          </span>
          <span>
            Seaward <Arrow />
          </span>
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
              <strong style={{ color: n < 0 ? "var(--rust)" : "var(--pine)" }}>
                {n > 0 ? "+" : "−"}
                {Math.abs(n)} m
              </strong>
            </div>
            <div aria-hidden="true" className={s.track}>
              <span />
              <span />
              <span />
              <i
                style={{
                  left: 50 + Math.min(0, n) + "%",
                  width: Math.abs(n) + "%",
                  background: n < 0 ? "var(--rust)" : "var(--pine)",
                }}
              />
            </div>
          </div>
        ))}
        <div className={s.ticks}>
          <span>−50 m</span>
          <span>−25 m</span>
          <span>0</span>
          <span>+25 m</span>
          <span>+50 m</span>
        </div>
        <div className={s.comparison} aria-live="polite">
          <svg viewBox="0 0 100 53.33" aria-hidden="true">
            <rect width="100" height="53.33" fill="#e4eae5" />
            <rect
              className={s.yards}
              width={(100 * Math.abs(d.min_m)) / 91.44}
              height="53.33"
              fill="#c84b31"
            />
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                d={`M${10 * i + 10} 0v53.33`}
                stroke="white"
                strokeWidth={i === 4 ? 1.6 : 0.8}
              />
            ))}
            <path d="M0 20H100M0 33.33H100" stroke="white" strokeDasharray="1 3" />
          </svg>
          <div>
            <b>{-d.min_m} m</b> of retreat is about {id === 0 ? "half" : "a fifth of"} the length of
            a football field, measured between goal lines.
          </div>
        </div>
        <p className={s.fine}>
          Each bar shows the total shift between surveys. The largest retreat and advance occurred
          at different spots.
        </p>
        <div className={s.cite}>
          <a href={d.source}>
            USGS study · p. 14 <Icon name="external" />
          </a>
          <button onClick={() => download(periods, "shoreline-shifts")}>
            <Icon name="download" /> Both periods · CSV
          </button>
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
        <div className={s.kicker}>Tide experiment</div>
        <h2>Did the sand move?</h2>
        <p>
          Raise the tide and follow the red dot. The water reaches farther up the beach, even though
          the sand stays put.
        </p>
      </div>
      <Tide answer={answer} />
      <div>
        <h3>Which mark works better across years?</h3>
        <Choice
          label="Choose a reference"
          items={["Today’s waterline", "A fixed height"]}
          selected={answer}
          set={set}
        />
        <div className={s.answer} data-answer={answer} role="status">
          {answer === -1
            ? "Choose a mark, then move the tide again. Which one stays in place?"
            : answer === 0
              ? "The dot moves with the tide. Two photos taken hours apart could suggest the beach shrank."
              : "The square stays put as the tide rises. If sand builds up or washes away, the slope can cross that same height in a new spot."}
        </div>
        <details>
          <summary>How USGS sets the height</summary>
          <p>
            Across <span className={s.metric}>{release.survey_count}</span> Ocean Beach surveys from{" "}
            <span className={s.metric}>{release.first_year}</span> to{" "}
            <span className={s.metric}>{release.last_year}</span>, USGS mapped two lines. Local mean
            high water sits <span className={s.metric}>{release.mhw_m_navd88} m</span> above the
            elevation reference called NAVD 88. Local mean sea level sits{" "}
            <span className={s.metric}>{release.msl_m_navd88} m</span> above that reference.
            Switching between the two can make the shoreline appear to move.
          </p>
          <a href={release.source}>
            USGS shoreline data · <span className={s.metric}>2004–2021</span>{" "}
            <Icon name="external" />
          </a>
        </details>
      </div>
    </section>
  );
}
function Reveal({ index }: { index: number }) {
  const [split, setSplit] = useState(56);
  const [photo, mask] = images[camera[index]][0];
  const name = sites[index].name;
  return (
    <div className={s.viewer}>
      <div className={s.square} role="group" aria-label={name + " satellite comparison, north up"}>
        {/* The survey grid is the center 1 km of both 2 km October 2023 tiles. */}
        <div className={s.layer} style={{ backgroundImage: `url("${photo}")` }} />
        <div
          className={s.layer}
          style={{ backgroundImage: `url("${mask}")`, clipPath: `inset(0 0 0 ${split}%)` }}
        />
        {split > 0 && split < 100 && (
          <div className={s.divider} style={{ left: split + "%" }}>
            <span>
              <Icon name="split" />
            </span>
          </div>
        )}
        <input
          type="range"
          min="0"
          max="100"
          aria-label={"Reveal satellite photo at " + name}
          aria-valuetext={split + "% satellite photo, " + (100 - split) + "% classification mask"}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
        />
      </div>
      <Choice
        label="Image view"
        items={["Photo", "Split", "Mask"]}
        selected={split === 100 ? 0 : split === 0 ? 2 : 1}
        set={(i) => setSplit([100, 50, 0][i])}
      />
    </div>
  );
}
function Pixels({ home }: { home: string }) {
  const [idx, set] = useState(0);
  const site = sites[idx];
  const grid = site.rows.join("");
  return (
    <section className={s.two} id="sites">
      <div>
        <div className={s.kicker}>Sentinel-2 · Oct 26, 2023</div>
        <h2>What can a satellite see?</h2>
        <p>
          Drag the divider to compare the satellite photo with its classification mask. Each colored
          square covers <b className={s.metric}>20 m × 20 m</b>.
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
          <span className={a.under}>Compare two satellite dates</span>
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
          <span>1 km × 1 km · North up</span>
        </div>
        <div className={s.map}>
          <Reveal index={idx} />
          <div className={s.legend}>
            <div className={s.legendTitle}>
              Class <span>Pixels</span>
            </div>
            {colors.map(([code, label, color]) => (
              <div key={code}>
                <i style={{ background: color }} />
                {label}
                <b>{(grid.split(code).length - 1).toLocaleString("en-US")}</b>
              </div>
            ))}
            <div>
              Total pixels<b>{grid.length.toLocaleString("en-US")}</b>
            </div>
          </div>
        </div>
        <div className={s.fine}>
          Contains modified Copernicus Sentinel data (<time>2023</time>).{" "}
          <a href={earth.metadata}>
            Scene record <Icon name="external" />
          </a>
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
      <div className={s.kicker}>Survey archive · Point Lobos to Fort Funston</div>
      <h2>When did the dates line up?</h2>
      <p>
        USGS lists <b className={s.metric}>{pairs.length}</b> flights from <time>2016</time> to{" "}
        <time>2025</time>. We found a satellite image that passed our initial checks on{" "}
        <b className={s.metric}>{same}</b> of those dates. The tide can still change between passes.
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
          className={s.save}
          disabled={!rows.length}
          onClick={() => download(rows, "flight-pairs")}
        >
          <span aria-live="polite">
            {rows.length} {rows.length === 1 ? "record" : "records"}
          </span>{" "}
          <Icon name="download" /> CSV
        </button>
      </div>
      <div className={s.table} tabIndex={0} role="region" aria-label="Flight and satellite pairs">
        <table aria-label="USGS flights and nearest qualifying satellite passes">
          <thead>
            <tr>
              {["USGS Flight Date", "Satellite Pass Date", "Offset", "Sensor"].map((label) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.flight_date}>
                <td>
                  <span aria-hidden="true" className={s.mobileLabel}>
                    USGS Flight Date
                  </span>
                  {fmt.format(new Date(r.flight_date))}
                </td>
                <td>
                  <span aria-hidden="true" className={s.mobileLabel}>
                    Satellite Pass Date
                  </span>
                  {fmt.format(new Date(r.date_utc))}
                </td>
                <td>
                  <span aria-hidden="true" className={s.mobileLabel}>
                    Offset
                  </span>
                  {r.offset_days === 0 ? (
                    <span className={s.same}>Same day</span>
                  ) : (
                    Math.abs(r.offset_days) +
                    (Math.abs(r.offset_days) === 1 ? " day " : " days ") +
                    (r.offset_days > 0 ? "later" : "earlier")
                  )}
                </td>
                <td>
                  <span aria-hidden="true" className={s.mobileLabel}>
                    Sensor
                  </span>
                  <a href={r.metadata} aria-label={r.platform + " metadata for " + r.date_utc}>
                    {r.platform
                      .replace("landsat-", "Landsat ")
                      .replace("sentinel-2", "Sentinel-2")
                      .replace(/([abc])$/, (suffix) => suffix.toUpperCase())}{" "}
                    <Icon name="external" />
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
        <a href={flightSource}>
          USGS · Flight dates <Icon name="external" />
        </a>
        <a
          href="#pairing"
          onClick={() => {
            const el = document.querySelector<HTMLDetailsElement>("#pairing");
            if (el) el.open = true;
          }}
        >
          How we paired dates <Icon name="down" />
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
      <CoastHeader page="surveys" standalone={standalone} />
      <main id="story" className={a.container}>
        <Chart home={home} />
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
              USGS Open-File Report 2007–1217 · Long-term Change, printed p. 14{" "}
              <Icon name="external" />
            </a>
          </details>
          <details id="pairing">
            <summary>How did we pair the dates?</summary>
            <p>
              We screened Landsat Tier 1 and Sentinel-2 scenes for up to 20% cloud cover across the
              whole image and coverage of four sample points. For each flight we chose the nearest
              qualifying UTC date, preferring the earlier date in a tie. We chose the least cloudy
              scene that day, then sorted ties by scene ID. The catalog snapshot ends{" "}
              <span className={s.metric}>December 2026</span>.
            </p>
            <p>
              These are possible comparisons. We still need to check local clouds, flight coverage,
              survey times and tides. A flight over San Francisco cannot verify conditions at Sharp
              Park or Linda Mar in Pacifica.
            </p>
            <a href={pairs[0].usgs}>
              USGS flight data <Icon name="external" />
            </a>{" "}
            ·{" "}
            <a href="https://planetarycomputer.microsoft.com/api/stac/v1/collections/landsat-c2-l2">
              Landsat catalog <Icon name="external" />
            </a>{" "}
            ·{" "}
            <a href="https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a">
              Sentinel-2 catalog <Icon name="external" />
            </a>
          </details>
          <details>
            <summary>Can we measure erosion from these pixels?</summary>
            <p>
              The photo and mask cover the same square kilometer on the same date. Each photo pixel
              spans <span className={s.metric}>10 m</span>. The mask groups the same area into{" "}
              <span className={s.metric}>20 m</span> cells. One image can show where water was
              visible. Measuring change takes repeated observations with a consistent reference. The
              map groups the Sentinel-2 classification into water, vegetation, unvegetated surfaces,
              clouds and cloud shadows, and all remaining classes. A single pixel can contain both
              water and sand.
            </p>
            <a href="https://sentiwiki.copernicus.eu/web/s2-processing">
              Copernicus · Scene classification <Icon name="external" />
            </a>
          </details>
          <details>
            <summary>Do we have a full 20 years?</summary>
            <p>
              Our goal is <span className={s.metric}>2006–2026</span>. The 221-survey shoreline
              release ends in <time>2021</time>. The separate flight archive contains 3D surface
              data through <span className={s.metric}>February 2025</span>. We haven’t measured
              positions from those files or verified a continuous record through <time>2026</time>.
            </p>
            <a href={release.source}>
              USGS · Ocean Beach shoreline release <Icon name="external" />
            </a>
          </details>
        </section>
      </main>
      <footer className={a.container + " " + s.cite}>
        <a href={home + "#coastal-costs"}>
          Who pays for coastal protection? <Arrow />
        </a>
        <a href="#top">
          Back to top <Icon name="up" />
        </a>
      </footer>
    </div>
  );
}
