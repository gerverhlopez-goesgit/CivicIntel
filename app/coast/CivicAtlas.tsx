import Link from "next/link";
import CoastStudy from "./CoastStudy";
import CoastHeader from "./CoastHeader";
import ShadowLink from "./ShadowLink";
import { SeaLevel, Spending } from "./CoastCharts";
import { Arrow, Chevron } from "./Graphics";
import { reports, sources } from "./coastData";
import a from "./atlas.module.css";
import h from "./home.module.css";
import s from "./ocean.module.css";

const destinations = [
  {
    title: "Shoreline map",
    href: "/coast/shoreline?site=ocean",
    text: "Compare seven California beaches.",
    icon: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16",
  },
  {
    title: "Satellite view",
    href: "/coast/satellite?site=ocean",
    text: "Compare two images of Ocean Beach.",
    icon: "M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5",
  },
  {
    title: "Pollution atlas",
    href: "/pollution",
    text: (
      <>
        <span className={s.unit}>
          PM2.5 µg/m<sup>³</sup>
        </span>{" "}
        <span className={s.unit}>· 2022–2024</span>
      </>
    ),
    icon: "M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M5 16h7a3 3 0 1 1-3 3",
  },
];

function Methods() {
  return (
    <section className={s.methods} id="sources" aria-label="Sources and methods">
      <details>
        <summary>
          How did USGS measure the shoreline? <Chevron />
        </summary>
        <p>
          Survey crews traced the line where the beach meets a fixed elevation called mean high
          water. They compared surveys from <time>1997–98</time> and <time>2004–06</time>. The rates
          describe those years. They don’t tell us how fast the bluff is eroding today.
        </p>
        <p>
          The map marks the approximate locations of reach 1 in the north and reaches 5 and 6 in the
          south. In parts of reach 6, water met the protective structures and crews couldn’t measure
          the line. Arrows show direction only. The curves offshore are decorative.
        </p>
        <div>
          <a href={sources.erosion}>
            USGS report, chapter 2 <Arrow up />
          </a>
          <a href={sources.surveys}>
            USGS surveys, <time>2004–2021</time> <Arrow up />
          </a>
          <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2023.html">
            Census TIGER/Line map data <Arrow up />
          </a>
        </div>
      </details>
      <details>
        <summary>
          What does the project budget cover? <Chevron />
        </summary>
        <p>
          The San Francisco Public Utilities Commission tracks the entire Ocean Beach Climate Change
          Adaptation Project under number <b>10015554</b>. The work includes a buried seawall, sand
          replenishment and a public trail.
        </p>
        <p>
          The forecast includes all spending through the selected quarter. Adding the two would
          count the same dollars twice. The reports don’t isolate the cost of rising seas.
        </p>
        <div>
          <a href={sources.project}>
            Project plan <Arrow up />
          </a>
          {reports.map((r) => (
            <a href={r.url} key={r.date}>
              <time dateTime={r.date}>{r.label}</time> <Arrow up />
            </a>
          ))}
        </div>
      </details>
      <details>
        <summary>
          How does sea level affect erosion? <Chevron />
        </summary>
        <p>
          Higher water lets waves reach farther up the beach. How much sand moves depends on storms,
          the slope of the beach and the sand that returns between storms.
        </p>
        <p>
          The California Ocean Protection Council gives five scenarios for San Francisco. Each curve
          connects the median projections for each decade relative to <time>2000</time>. They
          measure vertical rise. A foot of sea level rise doesn’t mean the shoreline will move
          inland by a foot.
        </p>
        <div>
          <a href={sources.levels}>
            State guidance, appendix 2, table 6 <Arrow up />
          </a>
        </div>
      </details>
    </section>
  );
}

export default function CivicAtlas() {
  return (
    <div className={a.page + " " + h.home + " " + s.study} id="top">
      <a className={a.skip} href="#main">
        Skip to study
      </a>
      <CoastHeader page="coast" standalone={false} />
      <main id="main" className={a.container + " " + h.wrap}>
        <div id="main-content">
          <CoastStudy />
        </div>
        <section id="protection" aria-labelledby="protection-title" className={s.protection}>
          <div className={s.heading}>
            <div>
              <div className={s.period}>South Ocean Beach · Adaptation</div>
              <h2 id="protection-title">Protecting the south end</h2>
            </div>
            <a className={h.link} href="/coast/coast.csv" download="CivicIntel_Ocean_Beach.csv">
              Download data
              <svg
                aria-hidden="true"
                height="17"
                width="17"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" />
              </svg>
            </a>
          </div>
          <p className={s.context}>
            San Francisco plans to protect the Lake Merced Tunnel, which carries wastewater beneath
            the bluff, while keeping the beach accessible.
          </p>
          <div className={h.grid}>
            <Spending />
            <SeaLevel />
          </div>
          <ShadowLink />
        </section>
        <Methods />
        <section id="explore" aria-labelledby="explore-title" className={s.explore}>
          <h2 id="explore-title">Continue exploring</h2>
          <div className={s.strip}>
            {destinations.map(({ href, title, text, icon }) => (
              <a key={href} href={href}>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="21"
                  height="21"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <path d={icon} />
                </svg>
                <span>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
                <Arrow />
              </a>
            ))}
          </div>
        </section>
      </main>
      <footer id="about" className={a.container + " " + h.footer}>
        <span>Research and graphics by Civic Intelligence Lab</span>
        <nav aria-label="Footer">
          <Link href="/#research">Research</Link>
          <a href="#sources">Sources and methods</a>
          <a href="#top">
            Back to top{" "}
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M10 3v14m-6-6 6 6 6-6" />
            </svg>
          </a>
        </nav>
      </footer>
    </div>
  );
}
