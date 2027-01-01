"use client";

import { useState } from "react";
import CoastArt from "./CoastArt";
import { reaches, sources } from "./coastData";
import { Arrow } from "./Graphics";
import s from "./ocean.module.css";
import h from "./home.module.css";

const notes = [
  "Near Golden Gate Park, sand built up along the seawall. USGS called this stretch reach 1.",
  "Near Sloat Boulevard, the shoreline retreated. The rate covers reaches 5 and 6.",
];

export default function CoastStudy() {
  const [active, setActive] = useState<number | null>(null);
  const select = (i: number) => setActive((current) => (current === i ? null : i));
  return (
    <section id="ocean-beach" className={s.intro} aria-labelledby="hero-title">
      <div className={s.copy}>
        <div className={s.location}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.7" />
          </svg>
          San Francisco · Coastal study
        </div>
        <h1 id="hero-title">Ocean Beach</h1>
        <p className={s.lead}>
          The shoreline advanced near Golden Gate Park and retreated near Sloat Boulevard. A single
          average would hide that difference.
        </p>
        <div className={s.period}>USGS · 1997–2006 surveys</div>
        <div className={s.rates} role="group" aria-label="Highlight a section of the beach">
          {reaches.map((r, i) => (
            <button
              key={r.name}
              type="button"
              onClick={() => select(i)}
              aria-pressed={active === i}
              aria-controls="reach-map"
              className={s.rate}
            >
              <span className={s.end}>
                <span className={s.direction}>
                  <Arrow />
                </span>
                {r.name}
              </span>
              <strong>
                {Math.abs(r.rate).toFixed(1)} <span>m/yr</span>
              </strong>
              <span>{r.rate > 0 ? "seaward" : "inland"}</span>
            </button>
          ))}
        </div>
        <div className={s.actions}>
          <a href="#costs" className={h.link}>
            Project spending <Arrow />
          </a>
          <a href="/coast/surveys" className={h.link}>
            Historical surveys <Arrow />
          </a>
        </div>
      </div>
      <figure className={s.frame} id="reach-map">
        <div className={s.cartography}>
          <CoastArt active={active} />
          {reaches.map((r, i) => (
            <button
              type="button"
              key={r.name}
              className={s.mapLabel}
              onClick={() => select(i)}
              aria-pressed={active === i}
            >
              {r.name}
            </button>
          ))}
        </div>
        <figcaption>
          <span aria-live="polite">
            {active === null
              ? "Select either end for survey notes. Locations are approximate."
              : notes[active]}
          </span>
          <a href={sources.erosion} className={h.link}>
            USGS study <Arrow up />
          </a>
        </figcaption>
      </figure>
    </section>
  );
}
