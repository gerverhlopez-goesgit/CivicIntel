"use client";

import { useState } from "react";
import { Arrow } from "./Graphics";
import { sources } from "./coastData";
import a from "./atlas.module.css";
import s from "./coastalCosts.module.css";

const topics = [
  {
    label: "Tourism",
    x: 14,
    y: 48,
    title: "Where do visitors go instead?",
    body: "If a beach entrance closes, some visitors may take a longer route. Others may choose another beach or stay home.",
    measure:
      "Compare visits and travel time on similar days at nearby beaches. A trip that moves down the coast still has value.",
    records: "Visitor counts, access closures, travel surveys",
  },
  {
    label: "Public works",
    x: 33,
    y: 59,
    title: "Who funds the tunnel work?",
    body: "San Francisco reports spending on the whole Ocean Beach project. To see who pays for tunnel protection, we need the contracts and the sources of each payment.",
    measure:
      "Match invoices to grants and utility funds. A grant that covers an invoice changes who pays. The work still costs the same.",
    records: "Contracts, invoices, funding agreements",
  },
  {
    label: "Highways",
    x: 50,
    y: 24,
    title: "What would a detour cost?",
    body: "If erosion closes a highway, the agency may pay for repairs while drivers lose time on a detour.",
    measure:
      "Compare repair and relocation costs over the same years. Track extra travel time separately using traffic counts and closure dates.",
    records: "Road contracts, closure logs, traffic counts",
  },
  {
    label: "Local revenue",
    x: 68,
    y: 15,
    title: "Which businesses lose sales?",
    body: "A café beside a closed entrance could lose customers even if a shop a mile away gains them. City tax receipts may tell a different story.",
    measure:
      "Compare sales near both entrances before and after a closure. Track tax receipts separately so the same sale is counted once.",
    records: "Sales by area, tax receipts, visitor counts",
  },
  {
    label: "Housing",
    x: 87,
    y: 12,
    title: "What does a move cost?",
    body: "Renters and owners face different bills if a home becomes unsafe. A move can mean temporary lodging, storage and a longer commute.",
    measure:
      "Record moving expenses, rent changes and insurance payments separately. Show what households paid after any reimbursement.",
    records: "Relocation records, rents, insurance claims",
  },
];

function Neighborhood() {
  return (
    <svg className={s.land} viewBox="0 0 800 310" aria-hidden="true">
      <path fill="#dff0f2" d="M0 0h800v310H0z" />
      <circle cx="65" cy="62" r="34" fill="#efba49" />
      <path
        fill="#fffdf6"
        d="M0 72h40l12-5 17 2 11 3 22 2 21 4H0zm145-35h22l10-5 24 1 13 3 39 4H132z"
      />
      <path
        stroke="#315d68"
        fill="none"
        strokeWidth="2.4"
        d="M118 84q7-3 11 2 4-6 11-5m10-13q5-2 9 2 4-5 10-4"
      />
      <path
        fill="#a8c9c9"
        d="M130 140l39-9 39-4 63-27 65-9 63 9 72-32 77 12 52 2 76-38 37 6 45-18 42 8v141z"
      />
      <path
        fill="#709689"
        d="M193 148l48-18 62-21 48 4 73-15 51 12 100-22 52-14 54-4 48 9 37-12 34-11v130z"
      />
      <path fill="#3f7991" d="M0 132h272v178H0z" />
      <path fill="#519eac" d="M0 156l120 9 133-12v157H0z" />
      <path fill="#1a536e" d="M0 232q92-6 160 14l82-22v86H0z" />
      <path
        fill="#e3ae70"
        d="M0 310l57-32 37-36 79-26 40-35 17-36 81-7 46-17 90 6 89-1 114-14 150-6v204z"
      />
      <path fill="#f5d69e" d="M0 310l54-32 44-47 66-11 54-40 7-19 22-10-17 54-57 40-57 13-46 52z" />
      <path
        fill="#af5639"
        d="M190 253l42-72 12-32 26-4 63 12 151-8 165-21 151-1v20l-135-1-141 14-78 14-103-2-84 27-47 47z"
      />
      <path fill="#bd7953" d="M141 310l54-44 96-22 78 11 132-38 134-11 92-17 73 4v117z" />
      <path fill="#93513d" d="M129 310l110-29 104-6 120 13 125-33 116 6 96-14v63z" />
      <path fill="#f4bc78" d="M172 310l114-22 168 17 142-34 99 4 105-16v9l-90 17-108-6-126 31z" />
      <path
        fill="#76905a"
        d="M214 158l19-21 72-13 150-6 63-1 149-12 133-3v28l-141 6-138 15-193 3-67-10z"
      />
      <path fill="#394f58" d="M317 129l136-6 21 21-178 6z" />
      <path stroke="#fff4ba" strokeDasharray="16 11" strokeWidth="3" d="M313 140l150-6" />
      <path
        fill="#fff"
        d="M0 208l50-1 54 6 34 10 22-5-26 13-48-12-43-7zm0-35l62 2 41 7-42-4H0zm15-29l45-3 36 2-53 3zm2 106l46-5 22-7-11 9-17 4z"
      />
      <path
        stroke="#ccf4ea"
        fill="none"
        strokeWidth="4"
        d="M0 194q32-6 62 1t68 9m4-62h32m-76 12h42"
      />
      <circle cx="264" cy="248" r="36" fill="#344453" stroke="#61463b" strokeWidth="4" />
      <circle cx="264" cy="248" r="29" fill="#172f41" stroke="#ebdbc0" strokeWidth="7" />
      <path fill="#6eb6bd" d="M241 256q9-4 23 0t23 0a24 24 0 0 1-46 0" />
      <g transform="translate(361 103)">
        <path fill="#c84b31" d="M0 17l7-1 9-12h31l10 12 10 3 1 10H0z" />
        <path fill="#f5f7ee" d="M14 16l6-9h10v9zm20 0V7h10l8 9z" />
        <circle cx="14" cy="29" r="6" fill="#243c48" />
        <circle cx="54" cy="29" r="6" fill="#243c48" />
      </g>
      <path stroke="#644c38" strokeWidth="4" d="M153 187l7 37" />
      <path fill="#c84b31" d="M122 192q25-36 63-12l-17 6-15 1-14 6z" />
      <path fill="#fff5dc" d="M139 193q5-15 12-16l2 10zm12-16q10-1 17 9l17-6q-23-10-34-3" />
      <g transform="translate(489 71)">
        <path fill="#ffeac4" d="M0 0h106v54H0z" />
        <path fill="#324b50" d="M-3-5h112v9H-3zM11 23h32v22H11zm55 0h28v31H66z" />
        <path fill="#c84b31" d="M0 9h106l6 13H-6z" />
        {[8, 30, 52, 74, 96].map((x) => (
          <path key={x} transform={`translate(${x} 9)`} fill="#ffeed6" d="M0 0h9l1 13H-1z" />
        ))}
      </g>
      <path fill="#f3d8ad" d="M643 77l49-29 46 29v41h-95z" />
      <path fill="#b95737" d="M631 80l61-39 58 39h-17l-41-25-44 25z" />
      <path fill="#2b515a" d="M657 83h16v17h-16zm28 5h14v30h-14zm25-5h16v17h-16z" />
      {[303, 474, 617, 763, 790].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i < 2 ? 126 : 115}) scale(${i === 3 ? 1 : 0.72})`}>
          <path fill="#523c2a" d="M-4 2v-54h8V2z" />
          <path fill="#204b39" d="M0-98L-19-54h7l-15 32h53L12-54h8z" />
          <path fill="#426b47" d="M0-98L-19-54h7l-15 32h16L0-59z" />
        </g>
      ))}
    </svg>
  );
}

export default function CoastalCosts() {
  const [current, select] = useState(1);
  const topic = topics[current];
  return (
    <>
      <section className={a.section} id="coastal-costs" aria-labelledby="who-pays" data-reveal="">
        <div className={a.sectionHead}>
          <h2 id="who-pays">Who pays when the shoreline moves?</h2>
          <span className={a.eyebrow}>Research questions</span>
        </div>
        <div className={s.box}>
          <div className={s.visual}>
            <div className={s.scene}>
              <Neighborhood />
              {topics.map((item, i) => (
                <button
                  key={item.label}
                  className={s.pin}
                  style={{ left: item.x + "%", top: item.y + "%" }}
                  type="button"
                  aria-label={"Explore " + item.label}
                  aria-pressed={i === current}
                  aria-controls="cost-question"
                  onClick={() => select(i)}
                >
                  <span>{i + 1}</span>
                </button>
              ))}
            </div>
            <div className={s.options} role="group" aria-label="Coastal costs">
              {topics.map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={i === current}
                  aria-controls="cost-question"
                  onClick={() => select(i)}
                >
                  <b>{i + 1}</b> {item.label}
                </button>
              ))}
            </div>
            <p className={s.caption}>
              Choose a number to follow a cost. The drawing shows an example community.
            </p>
          </div>
          <div className={s.answer} id="cost-question" aria-live="polite" aria-atomic="true">
            <span className={a.eyebrow}>
              0{current + 1} / {topic.label}
            </span>
            <h3>{topic.title}</h3>
            <p>{topic.body}</p>
            <p>{topic.measure}</p>
            <div className={s.records}>
              <span className={a.eyebrow}>Records to check</span>
              {topic.records}
            </div>
          </div>
        </div>
      </section>
      <section id="cameras" className={a.section} data-reveal="" aria-labelledby="observations">
        <div className={s.field}>
          <div>
            <span className={a.eyebrow}>Ocean Beach · San Francisco</span>
            <h2 id="observations">Where was the shoreline?</h2>
            <p>
              The water can reach farther up the beach at high tide. A camera captures that moment.
              To track erosion, we need surveys that use the same reference elevation.
            </p>
            <p>
              We want to track 20 years of change. The U.S. Geological Survey (USGS) published 221
              surveys from 2004 through 2021. We’re looking for comparable surveys to extend that
              record.
            </p>
          </div>
          <div className={s.sources}>
            {[
              [
                "Can a beach grow and erode?",
                "Historical surveys · Explore the evidence",
                "/coast/surveys",
              ],
              [
                "Explore the shoreline map",
                "Seven beaches · Humboldt to San Diego",
                "/coast/shoreline",
              ],
              [
                "Compare satellite images",
                "San Francisco and Pacifica · 2023 and 2026",
                "/coast/satellite",
              ],
              [
                "Explore the coastal camera map",
                "California coast · San Francisco and Pacifica pilot",
                "/coast/cameras?site=ocean",
              ],
              [
                "California coastal webcams",
                "California Coastal Commission · Directory",
                "https://www.coastal.ca.gov/publiced/fun/webcams.html",
              ],
              ["221 shoreline surveys", "USGS · Ocean Beach · 2004–2021", sources.surveys],
            ].map(([name, publisher, href]) => (
              <a key={name} href={href}
                target={href.startsWith("/") ? undefined : "_blank"}
                rel={href.startsWith("/") ? undefined : "noopener noreferrer"}>
                <span>
                  <strong className={a.under}>{name}</strong>
                  <small>{publisher}</small>
                </span>
                <Arrow up={!href.startsWith("/")} />
              </a>
            ))}
          </div>
        </div>
        <div className={a.reading}>
          <details>
            <summary>How will we measure erosion?</summary>
            <p>
              We plan to draw fixed lines across the beach in QGIS. For each survey date, we’ll
              measure where the mean high water line crosses each one. We’ll compare the same
              seasons and show where surveys are missing.
            </p>
            <p>
              We’ll use Google Earth Engine to look for satellite images close to survey dates.
              We’ll check image positions against the surveys before using them to estimate
              distances. Tracking the bluff edge requires a separate measurement.
            </p>
          </details>
          <details>
            <summary>What could protection save?</summary>
            <p>
              Under the same sea level scenario, compare two choices over the same years. What would
              it cost to keep repairing the existing infrastructure? What would the city spend on
              longer-term protection and the repairs it would still need?
            </p>
            <p>
              We’ll report how the comparison changes with the discount rate and who pays under each
              option. The project accounts above show spending and forecasts. They cannot tell us
              how much damage the city would avoid.
            </p>
          </details>
        </div>
      </section>
    </>
  );
}
