"use client";
import { useState, useRef, useEffect } from "react";
import s from "./atlas.module.css";
import { Arrow } from "./Graphics";
import CoastArt from "./CoastArt";
import { sources, reports, years, scenarios, reaches, coastCSV } from "./coastData";

export function CoastFigure() {
  return (
    <figure className={s.coastFig}>
      <CoastArt />
      <figcaption>
        <div className={s.figureLine}>
          <strong>Ocean Beach, San Francisco</strong>
          <a href={sources.erosion} className={s.inlineLink}>
            <span className={s.under}>USGS study</span>
            <Arrow up />
          </a>
        </div>
        <div className={s.eyebrow}>Shoreline change · 1997–2006 surveys</div>
        <div className={s.reaches}>
          {reaches.map((r) => (
            <div key={r.name}>
              <span>{r.name}</span>
              <strong>{Math.abs(r.rate).toFixed(1)} m/yr</strong>
              <span>{r.rate > 0 ? "seaward" : "inland"}</span>
            </div>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
function Budget() {
  const [idx, setIdx] = useState(reports.length - 1);
  const chosen = reports[idx];
  const rows = [
    ["Spent to date", chosen.spent],
    ["Approved budget", chosen.budget],
    ["Forecast total", chosen.forecast],
  ] as const;
  return (
    <article id="costs" className={s.coastCard}>
      <div className={s.cardTop}>
        <span className={s.blueTag}>Project spending</span>
        <select
          aria-label="Financial report date"
          value={idx}
          onChange={(e) => setIdx(Number(e.target.value))}
        >
          {reports.map((r, i) => (
            <option key={r.date} value={i}>
              {r.label}
            </option>
          ))}
        </select>
      </div>
      <h3>What has the city spent?</h3>
      <p>
        San Francisco’s plan includes a buried seawall, fresh sand for the beach and a public trail.
      </p>
      <div className={s.bars} aria-live="polite">
        {rows.map(([label, val]) => (
          <div key={label}>
            <div>
              <span>{label}</span>
              <strong>${val.toFixed(1)}M</strong>
            </div>
            <div className={s.track} aria-hidden="true">
              <i style={{ width: (100 * val) / chosen.forecast + "%" }} />
            </div>
          </div>
        ))}
      </div>
      <p className={s.coastNote}>
        The forecast includes what the city has already spent. It covers the whole project, so it
        can’t tell us how much of the cost comes from rising seas.
      </p>
      <a className={s.inlineLink} href={chosen.url}>
        <span className={s.under}>SFPUC report · {chosen.label}</span>
        <Arrow up />
      </a>
    </article>
  );
}
function WaterLevel() {
  const [choice, setChoice] = useState(2);
  const [yr, setYr] = useState(2);
  const selected = scenarios[choice];
  const x = (i: number) => 6 + (348 * i) / 7;
  const y = (v: number) => 117 - v * 16;
  const value = selected.levels[yr];
  return (
    <article id="sea-level" className={s.coastCard}>
      <div className={s.cardTop}>
        <span className={s.greenTag}>Sea level</span>
        <select
          aria-label="Sea level scenario"
          value={choice}
          onChange={(e) => setChoice(Number(e.target.value))}
        >
          {scenarios.map((sc, i) => (
            <option key={sc.label} value={i}>
              {sc.label}
            </option>
          ))}
        </select>
      </div>
      <h3>How high could seas rise?</h3>
      <div className={s.levelNumber} aria-live="polite">
        <strong>+{value.toFixed(1)} ft</strong>
        <span>
          in {years[yr]}
          <br />
          compared with 2000
        </span>
      </div>
      <div className={s.plot}>
        <div className={s.axis} aria-hidden="true">
          {[6, 4, 2, 0].map((n) => (
            <span key={n} style={{ top: (y(n) / 126) * 100 + "%" }}>
              {n} ft
            </span>
          ))}
        </div>
        <div className={s.plotInside}>
          <svg
            viewBox="0 0 360 126"
            className={s.chart}
            role="img"
            aria-label={
              selected.label +
              " scenario in San Francisco. " +
              years.map((yr, i) => yr + ", " + selected.levels[i].toFixed(1) + " feet").join(". ") +
              ". Other scenarios shown in gray."
            }
          >
            {[0, 2, 4, 6].map((n) => (
              <path
                key={n}
                d={"M6 " + y(n) + "h348"}
                stroke="#dededb"
                strokeDasharray={n ? "3 3" : undefined}
              />
            ))}
            {scenarios.map(
              (sc, i) =>
                i !== choice && (
                  <polyline
                    key={sc.label}
                    points={sc.levels.map((v, j) => x(j) + "," + y(v)).join(" ")}
                    stroke="#abbac2"
                    fill="none"
                    strokeWidth="1.55"
                  />
                ),
            )}
            <path
              d={"M" + x(yr) + " 8V117"}
              stroke="#a83b26"
              strokeWidth="1.1"
              strokeDasharray="3 3"
            />
            <polyline
              points={selected.levels.map((v, j) => x(j) + "," + y(v)).join(" ")}
              stroke="#1e3a8a"
              fill="none"
              strokeWidth="3"
            />
            {selected.levels.map((v, i) => (
              <circle
                key={i}
                cx={x(i)}
                cy={y(v)}
                r={yr === i ? 5.7 : 3.1}
                fill={yr === i ? "#c84b31" : "#1e3a8a"}
                stroke="#fff"
                strokeWidth="1.3"
              />
            ))}
          </svg>
        </div>
      </div>
      <div className={s.slide}>
        <input
          aria-label="Projection year"
          aria-valuetext={String(years[yr])}
          type="range"
          min="2030"
          max="2100"
          step="10"
          value={years[yr]}
          onChange={(e) => setYr(years.indexOf(Number(e.target.value)))}
        />
        <div>
          <span>2030</span>
          <span>2100</span>
        </div>
      </div>
      <p className={s.coastNote}>
        The blue line shows the median for the selected San Francisco scenario. Gray lines show the
        other four. Local waves and sand supply also shape how far the beach moves.
      </p>
      <a className={s.inlineLink} href={sources.levels}>
        <span className={s.under}>California’s 2024 guidance · Table 6</span>
        <Arrow up />
      </a>
    </article>
  );
}
export default function CoastStudy({ standalone }: { standalone: boolean }) {
  const download = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!standalone || !download.current) return;
    const url = URL.createObjectURL(new Blob([coastCSV], { type: "text/csv;charset=utf-8" }));
    download.current.href = url;
    return () => URL.revokeObjectURL(url);
  }, [standalone]);
  return (
    <section id="ocean-beach" aria-labelledby="coast-title" className={s.section} data-reveal="">
      <div className={s.sectionHead}>
        <h2 id="coast-title">Protecting Ocean Beach</h2>
        <a
          className={s.inlineLink}
          ref={download}
          download="CivicIntel_Ocean_Beach.csv"
          href={standalone ? undefined : "/coast/coast.csv"}
        >
          <span className={s.under}>Download coastal data</span>
          <svg
            width="17"
            height="17"
            viewBox="0 0 20 20"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.65"
            aria-hidden="true"
          >
            <path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" />
          </svg>
        </a>
      </div>
      <div className={s.coastPanels}>
        <Budget />
        <WaterLevel />
      </div>
      <div className={s.reading} id="sources">
        <details>
          <summary>What changed along the beach?</summary>
          <p>
            The U.S. Geological Survey compared the position of the mean high water line in 1997–98
            and 2004–06. It moved seaward in the north (reach 1) and inland in the south (reaches 5
            and 6). In parts of reach 6, water reached the protective structures and crews couldn’t
            measure the line.
          </p>
          <p>
            The rates above describe those surveys. They cannot tell us how fast the bluff is
            retreating today. The coastal illustration is schematic. USGS later released 221 surveys
            covering 2004–2021.
          </p>
          <div>
            <a className={s.inlineLink} href={standalone ? "https://civicintel.world/coast/surveys" : "/coast/surveys"}>
              Explore historical surveys <Arrow />
            </a>
            <a className={s.inlineLink} href={sources.erosion}>
              USGS report, chapter 2 <Arrow up />
            </a>
            <a className={s.inlineLink} href={sources.surveys}>
              2004–2021 survey data <Arrow up />
            </a>
          </div>
        </details>
        <details>
          <summary>How does sea level affect erosion?</summary>
          <p>
            As sea level rises, more waves can reach the base of a bluff. A storm can strip sand
            from the beach in days. Some of that sand can return in calmer weather. A narrow beach
            in one photograph can also reflect the tide.
          </p>
          <p>
            California’s Ocean Protection Council publishes five scenarios for San Francisco. We
            show the median sea level in each decade relative to 2000. The estimates include local
            land movement. A foot of sea level rise does not translate directly into a foot of
            shoreline retreat.
          </p>
          <div>
            <a className={s.inlineLink} href={sources.levels}>
              State guidance, chapter 3 and appendix 2 <Arrow up />
            </a>
          </div>
        </details>
        <details>
          <summary>What do the project costs cover?</summary>
          <p>
            The San Francisco Public Utilities Commission (SFPUC) tracks the Ocean Beach Climate
            Change Adaptation Project under number 10015554. Work includes protecting the bluff
            above the Lake Merced Tunnel. The wider project also covers beach access and habitat.
          </p>
          <p>
            Each report gives cumulative spending, the approved budget and a forecast for the full
            project. We display millions of dollars rounded to one decimal place. Adding the three
            figures or summing the quarterly totals would count the same dollars more than once.
          </p>
          <p>
            To estimate the extra cost of rising seas, we would compare losses and protection costs
            under different local sea levels while holding other conditions fixed. These accounts
            alone cannot answer that question.
          </p>
          <div>
            <a className={s.inlineLink} href={sources.project}>
              Project plan <Arrow up />
            </a>
            {reports.map((r) => (
              <a className={s.inlineLink} key={r.date} href={r.url}>
                {r.label} <Arrow up />
              </a>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
