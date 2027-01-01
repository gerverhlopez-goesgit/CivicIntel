"use client";
import { useEffect, useState } from "react";
import outline from "../cameras/outline.json";
import { Mark, Arrow } from "../Graphics";
import { sites, total, sign, unit, csv, source, assessment, oceanReport, type Site } from "./sites";
import a from "../atlas.module.css";
import s from "./shoreline.module.css";

const file = "data:text/csv;charset=utf-8,%EF%BB%BF" + encodeURIComponent(csv());
const number = (i: number) => String(i + 1).padStart(2, "0");
function Chart({ site: t }: { site: Site }) {
  const span = total(t) ? 50 : 7;
  return (
    <div className={s.chart}>
      <div className={s.key}>
        <span>← Inland</span>
        <span>{total(t) ? "Meters" : "Meters / year"}</span>
        <span>Seaward →</span>
      </div>
      {[t.local, t.mean].map((n, i) => (
        <div key={i} className={s.row}>
          <div className={s.values}>
            <span>
              {i === 0
                ? total(t)
                  ? "Largest retreat"
                  : "Local extreme"
                : total(t)
                  ? "Beach average"
                  : t.region + " region average"}
            </span>
            <b>
              {sign(n)} {unit(t)}
            </b>
          </div>
          <div className={s.track} aria-hidden="true">
            <div
              style={{
                left: 50 + (Math.min(n, 0) * 50) / span + "%",
                width: (Math.abs(n) * 50) / span + "%",
                background: n < 0 ? "var(--rust)" : "var(--pine)",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
function MapPanel({ idx, select }: { idx: number; select: (i: number) => void }) {
  return (
    <div id="study-map" className={s.mapPanel}>
      <div className={s.mapTitle}>
        <span>Choose a beach</span>
        <span className={s.tag}>California &nbsp; N ↑</span>
      </div>
      <div className={s.map} role="group" aria-label="Seven study locations from north to south">
        <svg viewBox="-45 0 585 520" aria-hidden="true">
          <defs>
            <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1" fill="#b9d2dc" />
            </pattern>
            <clipPath id="land">
              <path d={outline.california} />
            </clipPath>
          </defs>
          <rect x="-45" width="585" height="520" fill="#e9f3f7" />
          <rect x="-45" width="585" height="520" fill="url(#dots)" />
          <path d={outline.neighbors} fill="#edf0e8" stroke="#c9d2cd" />
          <path d="M419 479L524 471L540 471V520H442Z" fill="#edf0e8" />
          <path
            d={outline.california}
            fill="#fffdf6"
            stroke="#729486"
            strokeWidth="1.7"
            fillRule="evenodd"
          />
          <path d={outline.counties} clipPath="url(#land)" stroke="#cad5ca" fill="none" />
          <text transform="translate(242 131) rotate(55)" className={s.land}>
            CALIFORNIA
          </text>
          <text transform="translate(-6 333) rotate(40)" className={s.sea}>
            Pacific Ocean
          </text>
          {sites.map((t, i) => (
            <g key={t.slug} className={s.marker} onClick={() => select(i)}>
              <path
                d={"M" + t.lx + " " + t.ly + " H" + (t.x - 25) + " L" + t.x + " " + t.y}
                fill="none"
                stroke={idx === i ? "#1e3a8a" : "#577382"}
                strokeWidth={idx === i ? 2.5 : 1.5}
              />
              {idx === i && (
                <circle cx={t.x} cy={t.y} r={15} fill="#f4c55b" stroke="#fff" strokeWidth="2" />
              )}
              <circle
                cx={t.x}
                cy={t.y}
                r={idx === i ? 8 : 7}
                fill={idx === i ? "#1e3a8a" : "#1b4332"}
                stroke="white"
                strokeWidth={2}
              />
              <circle cx={t.x} cy={t.y} r={18} fill="transparent" />
            </g>
          ))}
        </svg>
        {sites.map((t, i) => (
          <button
            key={t.slug}
            type="button"
            id={"pick-" + t.slug}
            aria-label={t.name}
            aria-pressed={idx === i}
            style={{ right: ((540 - t.lx) / 585) * 100 + "%", top: (t.ly / 520) * 100 + "%" }}
            onClick={() => select(i)}
          >
            <span>{number(i)}</span>
            {t.short}
          </button>
        ))}
      </div>
      <div className={s.caption}>
        Markers show approximate locations. Each result describes one part of the beach.
      </div>
    </div>
  );
}
export default function Shoreline({ standalone = false }: { standalone?: boolean }) {
  const [idx, setIdx] = useState(6);
  const base = standalone ? "https://civicintel.world/" : "/";
  useEffect(() => {
    if (standalone) return;
    function read() {
      const key = new URLSearchParams(location.search).get("site");
      const i = sites.findIndex((t) => t.slug === key);
      setIdx(i < 0 ? 6 : i);
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, [standalone]);
  function select(i: number) {
    setIdx(i);
    if (!standalone) {
      const link = new URL(location.href);
      link.searchParams.set("site", sites[i].slug);
      link.hash = "";
      window.history.replaceState(window.history.state, "", link);
    }
  }
  const t = sites[idx];
  return (
    <div id="top" className={a.page + " " + s.root}>
      <a className={a.skip} href="#explore">
        Skip to map
      </a>
      <header className={a.header}>
        <div className={a.container + " " + s.head}>
          <a className={a.brand} href={base}>
            <Mark />
            Civic Intelligence Lab
          </a>
          <nav aria-label="Coastal research">
            <a className={a.under} href={base + "coast/surveys"}>
              Surveys
            </a>
            <a className={a.under} href={base + "coast/satellite"}>
              Satellite
            </a>
            <a className={a.under} href="#methods">
              Methods
            </a>
          </nav>
          <a className={a.primary + " " + a.headerLaunch} href={base + "coast/cameras"}>
            Coastal cameras <Arrow />
          </a>
        </div>
      </header>
      <main className={a.container}>
        <section id="explore" className={s.hero}>
          <div className={s.intro}>
            <div className={s.tag}>
              California <b>/</b> Shoreline history
            </div>
            <h1>
              How far has the <span>shoreline moved?</span>
            </h1>
            <p>
              Choose a beach from Humboldt to San Diego. Compare what happened at one spot with the
              average along a wider stretch of coast.
            </p>
          </div>
          <MapPanel idx={idx} select={select} />
          <div className={s.readout}>
            <div aria-live="polite" aria-atomic="true">
              <div className={s.tag}>
                {number(idx)} / 07 <b>·</b> {t.county} County
              </div>
              <h2>{t.name}</h2>
              <p className={s.sub}>{t.where}</p>
              <Chart site={t} />
              <p className={s.window}>
                {total(t) ? "Total change" : "Regional survey dates"} · {t.early} to {t.late}
              </p>
              <p className={s.note}>{t.note}</p>
            </div>
            <div className={s.controls}>
              <button onClick={() => select((idx + 6) % 7)} aria-label="Previous beach">
                ←
              </button>
              <button onClick={() => select((idx + 1) % 7)} aria-label="Next beach">
                →
              </button>
              <a className={a.under} href={source(t)}>
                {total(t) ? "USGS · p. 14" : "USGS · Table " + t.table} ↗
              </a>
            </div>
          </div>
        </section>
        <section className={s.cost} id="cost">
          <div>
            <div className={s.tag}>
              Local economics <b>/</b> {t.name}
            </div>
            <h2>{t.question}</h2>
          </div>
          <div>
            <p>{t.records}</p>
            <a className={a.inlineLink} href={base + "#coastal-costs"}>
              <span className={a.under}>Explore coastal costs</span> <Arrow />
            </a>
          </div>
        </section>
        <section id="compare" className={s.compare}>
          <div className={s.tag}>
            Field notes <b>/</b> North to south
          </div>
          <h2>Where did the shoreline retreat?</h2>
          <p>
            The minus sign means the shoreline moved inland. A plus sign means it moved toward the
            ocean. Select a row to see the location on the map.
          </p>
          <div className={s.list}>
            {sites.map((q, i) => (
              <a
                key={q.slug}
                href={standalone ? "#explore" : "?site=" + q.slug + "#explore"}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  select(i);
                  document.getElementById("pick-" + q.slug)?.focus({ preventScroll: true });
                  document
                    .getElementById(
                      window.matchMedia("(max-width: 880px)").matches ? "study-map" : "explore",
                    )
                    ?.scrollIntoView();
                }}
                aria-current={i === idx ? "location" : undefined}
              >
                <b>{number(i)}</b>
                <strong>{q.name}</strong>
                <span>
                  {q.early} to {q.late}
                </span>
                <em className={q.local < 0 ? s.loss : s.gain}>
                  {sign(q.local)} {unit(q)}
                  {total(q) ? " total" : ""}
                </em>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
          <p className={s.callout}>
            <strong>Why is Ocean Beach different?</strong> Its figure is the full distance over
            eight years. The other six show an average per year between surveys. The survey periods
            differ, so these examples cannot tell us which beach is changing fastest today.
          </p>
          <a className={a.inlineLink} download="CivicIntel_Seven_Shorelines.csv" href={file}>
            <span className={a.under}>Download measurements and sources</span> ↓
          </a>
        </section>
        <section id="methods" className={s.methods}>
          <div>
            <div className={s.tag}>Sources and methods</div>
            <h2>How to read the numbers</h2>
            <p>
              These seven places illustrate local differences. They cannot give us a statewide
              average or isolate the effects of climate change.
            </p>
          </div>
          <div>
            <details open>
              <summary>How were the sites chosen?</summary>
              <p>
                Six sites come from the U.S. Geological Survey’s 2006 assessment. Each marks an
                unusually large retreat or advance within one study region. The second bar averages
                the measured shoreline across that region. The map locates the beach approximately,
                without identifying the exact survey line.
              </p>
              <a href={assessment}>Hapke and colleagues · Tables 6 and 9 ↗</a>
            </details>
            <details>
              <summary>What does a yearly rate mean?</summary>
              <p>
                Researchers divided the distance between two mapped shoreline positions by the years
                between surveys. They compared older maps with laser surveys from 1998 or 2002. The
                dates shown cover the region’s surveys. The exact start date may vary by location.
              </p>
              <p>
                USGS estimated about ±0.4 meters per year of uncertainty for these short-term rates.
                A small difference can fall within that margin. The bars show past estimates. They
                do not predict future movement.
              </p>
              <a href={assessment}>USGS · Tables 2 and 5 ↗</a>
            </details>
            <details>
              <summary>What happened at Ocean Beach?</summary>
              <p>
                From April 1998 to April 2006 the mean high water line moved 2.7 meters seaward on
                average. At the spot with the most retreat, it moved 49.4 meters inland. The chart
                switches to meters for this comparison.
              </p>
              <a href={oceanReport}>Barnard and colleagues · Chapter 2 ↗</a>
              <a href={base + "coast/surveys"}>Compare Ocean Beach surveys →</a>
            </details>
          </div>
        </section>
      </main>
      <footer className={a.container + " " + s.foot}>
        <a href={base + "coast/satellite"}>Compare satellite images →</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
