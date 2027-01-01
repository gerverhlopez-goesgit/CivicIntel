"use client";

import { useEffect, useRef, useState } from "react";
import BeachPreview from "./BeachPreview";
import CoastHeader from "./CoastHeader";
import CoastalCosts from "./CoastalCosts";
import CostComparison from "./CostComparison";
import CountyMap from "./CountyMap";
import { Arrow, Chevron } from "./Graphics";
import { Icon } from "./shoreline/AtlasView";
import { sites } from "./shoreline/sites";
import { reports, scenarios, sources, years } from "./coastData";
import a from "./atlas.module.css";
import s from "./home.module.css";

function Spending() {
  const [idx, choose] = useState(reports.length - 1);
  const report = reports[idx];
  const { spent, budget, forecast } = report;
  const money = (n: number) => "$" + n.toFixed(1) + "M";
  const remaining = budget - spent;
  const gap = forecast - budget;
  const [segment, setSegment] = useState<number | null>(null);
  const parts = [
    {
      label: "Spent",
      amount: spent,
      detail: (
        <>
          The city reported <b>{money(spent)}</b> in cumulative spending through{" "}
          <b>{report.label}</b>.
        </>
      ),
    },
    {
      label: "Unspent",
      amount: remaining,
      detail: (
        <>
          <b>{money(budget)}</b> approved minus <b>{money(spent)}</b> spent leaves{" "}
          <b>{money(remaining)}</b> in the budget.
        </>
      ),
    },
    {
      label: "Above budget",
      amount: gap,
      detail: (
        <>
          The forecast exceeds the approved budget by <b>{money(gap)}</b>, or{" "}
          <b>{((100 * gap) / budget).toFixed(1)}%</b>.
        </>
      ),
    },
  ];
  return (
    <article id="costs" className={s.panel}>
      <div className={s.panelTop}>
        <h3>Project spending</h3>
        <label className={s.choose}>
          <select
            aria-label="Financial report date"
            value={idx}
            onChange={(e) => choose(Number(e.target.value))}
          >
            {reports.map((r, i) => (
              <option key={r.date} value={i}>
                {r.label}
              </option>
            ))}
          </select>
          <Chevron />
        </label>
      </div>
      <div className={s.stat} aria-live="polite">
        <strong>{money(spent)}</strong> <span>spent to date</span>
      </div>
      <p>
        San Francisco has spent <b>{((spent / budget) * 100).toFixed(1)}%</b> of its approved
        budget.
      </p>
      <figure className={s.budget} data-active={segment ?? "all"}>
        <figcaption>
          <span>Approved budget</span>
          <strong>{money(budget)}</strong>
        </figcaption>
        <div
          className={s.stack}
          role="img"
          aria-label={
            money(spent) +
            " spent, " +
            money(remaining) +
            " unspent in the approved budget, " +
            money(gap) +
            " above budget. Total forecast " +
            money(forecast) +
            "."
          }
        >
          <span style={{ width: (100 * spent) / forecast + "%" }} />
          <span style={{ width: (100 * remaining) / forecast + "%" }} />
          <svg width={(100 * gap) / forecast + "%"} height="100%" aria-hidden="true">
            <defs>
              <pattern id="forecast-lines" width="7" height="7" patternUnits="userSpaceOnUse">
                <rect width="7" height="7" fill="#fbe4db" />
                <path d="M-2 2L2 -2M0 7L7 0M5 9L9 5" stroke="#d95d39" strokeWidth="2.2" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#forecast-lines)" />
          </svg>
        </div>
        <div className={s.barKey}>
          {parts.map((part, i) => (
            <button
              key={part.label}
              type="button"
              aria-pressed={segment === i}
              aria-label={part.label + " " + money(part.amount)}
              onClick={() => setSegment(segment === i ? null : i)}
            >
              {part.label}
            </button>
          ))}
        </div>
        <div className={s.forecast}>
          <span>Forecast total</span>
          <strong>{money(forecast)}</strong>
        </div>
      </figure>
      <p className={s.caption} aria-live="polite">
        {segment === null ? (
          <>
            The forecast includes spending to date. It’s <b>{money(gap)}</b> above the approved
            budget.
          </>
        ) : (
          parts[segment].detail
        )}
      </p>
      <a className={s.link} href={report.url}>
        SFPUC report <Arrow up />
      </a>
    </article>
  );
}

function SeaLevel() {
  const [choice, change] = useState(2);
  const [year, setYear] = useState(2);
  const selected = scenarios[choice];
  const x = (i: number) => (i * 400) / (years.length - 1);
  const y = (v: number) => 113 - v * 16;
  const points = (levels: number[]) => levels.map((v, i) => x(i) + "," + y(v)).join(" ");
  const position = (year * 100) / (years.length - 1) + "%";
  return (
    <article id="sea-level" className={s.panel}>
      <div className={s.panelTop}>
        <h3>Sea level rise</h3>
        <label className={s.choose}>
          <select
            aria-label="Sea level scenario"
            value={choice}
            onChange={(e) => change(Number(e.target.value))}
          >
            {scenarios.map((sc, i) => (
              <option value={i} key={sc.label}>
                {sc.label}
              </option>
            ))}
          </select>
          <Chevron />
        </label>
      </div>
      <div className={s.stat} aria-live="polite">
        <strong>+{selected.levels[year].toFixed(1)} ft</strong>
        <span>
          in <b>{years[year]}</b>
        </span>
      </div>
      <p>
        Projected rise in San Francisco relative to <b>2000</b>.
      </p>
      <div className={s.plot}>
        <div className={s.lines}>
          <svg
            viewBox="0 0 400 120"
            preserveAspectRatio="none"
            width="100%"
            height="100%"
            aria-hidden="true"
          >
            {[0, 2, 4, 6].map((n) => (
              <path
                key={n}
                d={"M0 " + y(n) + "H400"}
                stroke="#dde2df"
                strokeDasharray={n ? "3 4" : "none"}
              />
            ))}
            <polygon
              points={"0,113 " + points(selected.levels) + " 400,113"}
              fill="#e7f3ed"
              opacity=".75"
            />
            {scenarios.map(
              (sc) =>
                sc !== selected && (
                  <polyline
                    key={sc.label}
                    points={points(sc.levels)}
                    fill="none"
                    stroke="#bac6c7"
                    strokeWidth="1.4"
                    vectorEffect="non-scaling-stroke"
                  />
                ),
            )}
            <path d={"M" + x(year) + " 4 V113"} stroke="#69787c" strokeDasharray="3 3" />
            <polyline
              points={points(selected.levels)}
              fill="none"
              stroke="#20624e"
              strokeWidth="2.6"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {[0, 2, 4, 6].map((n) => (
            <span key={n} className={s.y} style={{ top: y(n) / 1.2 + "%" }}>
              {n} ft
            </span>
          ))}
          {years.map((v, i) => (
            <span
              key={v}
              className={s.point}
              data-active={year === i}
              style={{ left: x(i) / 4 + "%", top: y(selected.levels[i]) / 1.2 + "%" }}
            />
          ))}
          <input
            type="range"
            min={0}
            max={years.length - 1}
            value={year}
            onChange={(e) => setYear(e.target.valueAsNumber)}
            aria-label="Sea level year"
            aria-valuetext={
              years[year] +
              ", " +
              selected.label +
              " scenario, " +
              selected.levels[year].toFixed(1) +
              " feet above 2000"
            }
          />
          <div className={s.axis}>
            <span hidden={year < 2}>2030</span>
            <span style={{ left: position }}>{years[year]}</span>
            <span hidden={year > 5}>2100</span>
          </div>
        </div>
      </div>
      <p className={s.caption}>
        Drag across the chart to change the year. Gray lines show the other four scenarios.
      </p>
      <a className={s.link} href={sources.levels}>
        California Ocean Protection Council <Arrow up />
      </a>
    </article>
  );
}

const studies = [
  ["cost-of-going-green", "San Francisco buildings", "The Cost of Going Green"],
  ["hidden-footprint-of-sugar", "Agricultural production", "The Hidden Footprint of Sugar"],
  ["price-of-clean-water", "Water infrastructure", "The Price of Clean Water"],
  ["real-cost-of-energy-transition", "Energy policy", "The Cost of the Energy Transition"],
  ["who-bears-the-burden", "Environmental equity", "Who Bears the Burden?"],
] as const;
const projects = [
  {
    id: "living",
    tag: "Urban economics",
    title: "Compare living costs",
    text: "Compare pay after rent and travel in two places.",
    action: "Open calculator",
    url: "",
  },
  {
    id: "pollution",
    tag: "Environmental economics",
    title: "Pollution economics",
    text: "Estimate the value of cleaner air in your county.",
    action: "Test a scenario",
    url: "/pollution/economics",
  },
  {
    id: "sugar-study",
    tag: "Political economy",
    title: "The Politics of Sugar",
    text: "Who gains from U.S. sugar policy? Who pays more?",
    action: "Read study",
    url: "/projects/sugar-power",
    network: true,
  },
  {
    id: "housing",
    tag: "Institutions",
    title: "The Homelessness System",
    text: "Trace Alameda County funds to service providers.",
    action: "Read study",
    url: "/projects/homelessness",
    network: true,
  },
];

function Research() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <section id="research" className={s.module}>
      <div id="projects" className={s.sectionHead}>
        <h2>Explore the research</h2>
      </div>
      <div className={s.grid} id="networks">
        {projects.map((p) => (
          <article id={p.id} key={p.id} className={s.project}>
            <div className={s.eyebrow}>{p.tag}</div>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            <div className={s.ctas}>
              {p.url ? (
                <a className={s.link} href={p.url} aria-label={p.action + " · " + p.title}>
                  {p.action}
                  <Arrow />
                </a>
              ) : (
                <button
                  className={s.link}
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={p.action + " · " + p.title}
                  onClick={() => dialog.current?.showModal()}
                >
                  {p.action}
                  <Arrow />
                </button>
              )}
              {p.network && (
                <a
                  className={s.sideLink}
                  aria-label={"Open network for " + p.title}
                  href={p.url + "/network"}
                >
                  Open network
                  <Arrow up />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      <details id="investigations" className={s.drawer}>
        <summary>
          Explore all investigations <span>5 proposed</span>
          <Chevron />
        </summary>
        <div id="emerging-investigations" className={s.studies}>
          {studies.map(([id, topic, title]) => (
            <a key={id} href={"/investigations#" + id}>
              <span>{topic}</span>
              <strong>{title}</strong>
              <Arrow up />
            </a>
          ))}
          <a className={s.link} href="/investigations">
            View research plans <Arrow />
          </a>
        </div>
      </details>
      <CostComparison dialog={dialog} />
    </section>
  );
}

export default function CoastHome() {
  const [beach, setBeach] = useState(sites.length - 1);
  useEffect(() => {
    function reveal() {
      const id = window.location.hash.slice(1);
      if (!id) return;
      const el = document.getElementById(id);
      const drawer = el?.closest("details");
      if (drawer && !drawer.open) {
        drawer.open = true;
        requestAnimationFrame(() => el?.scrollIntoView({ block: "start" }));
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  return (
    <div id="top" className={a.page + " " + s.home}>
      <a className={a.skip} href="#main">
        Skip to content
      </a>
      <CoastHeader page="home" standalone={false} />
      <main id="main" className={a.container + " " + s.wrap}>
        <section id="main-content" className={s.hero}>
          <div className={s.copy}>
            <span className={s.pill}>
              <i />
              USGS surveys · 7 beaches
            </span>
            <h1>
              California’s
              <br /> changing coast
            </h1>
            <p>
              Track shoreline shifts from Humboldt to San Diego. See what San Francisco has spent to
              protect Ocean Beach.
            </p>
            <div className={s.actions}>
              <a href={"/coast/shoreline?site=" + sites[beach].slug} className={s.primary}>
                Explore shoreline map <Arrow />
              </a>
              <a href="#costs" className={s.link}>
                Project costs <Icon name="down" />
              </a>
            </div>
          </div>
          <BeachPreview i={beach} set={setBeach} />
        </section>
        <section id="ocean-beach" className={s.module}>
          <div className={s.eyebrow}>San Francisco · Infrastructure</div>
          <div className={s.sectionHead}>
            <h2>Protecting Ocean Beach</h2>
            <a href="/coast" className={s.link}>
              Read the coastal study <Arrow />
            </a>
          </div>
          <div className={s.grid}>
            <Spending />
            <SeaLevel />
          </div>
          <details id="coastal-costs" className={s.drawer}>
            <summary>
              Who pays when the shoreline moves?
              <Chevron />
            </summary>
            <div className={s.questions}>
              <CoastalCosts />
            </div>
          </details>
        </section>
        <Research />
        <section className={s.module} id="air-quality">
          <span className={s.pill}>
            <i />
            CalEnviroScreen 5.0 · 58 counties
          </span>
          <div className={s.sectionHead}>
            <h2>California air quality</h2>
            <a href="/pollution" className={s.link}>
              Open pollution atlas <Arrow />
            </a>
          </div>
          <CountyMap standalone={false} preview />
        </section>
      </main>
      <footer className={a.container + " " + s.footer} id="about">
        <span>Research and graphics by Civic Intelligence Lab</span>
        <nav aria-label="Footer">
          <a href="/about#approach">Methods</a>
          <a id="sources" href="/coast#sources">
            Coastal sources
          </a>
          <a href="/coast/coast.csv" download="CivicIntel_Coast.csv">
            Coastal CSV <Icon name="download" />
          </a>
          <a href="#top">
            Back to top <Icon name="down" />
          </a>
        </nav>
      </footer>
    </div>
  );
}
