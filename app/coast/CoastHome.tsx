"use client";

import { useEffect, useRef, useState } from "react";
import BeachPreview from "./BeachPreview";
import CoastHeader from "./CoastHeader";
import ShadowLink from "./ShadowLink";
import CoastalCosts from "./CoastalCosts";
import CostComparison from "./CostComparison";
import CountyMap from "./CountyMap";
import { Arrow, Chevron } from "./Graphics";
import { Icon } from "./shoreline/AtlasView";
import { sites } from "./shoreline/sites";
import { Spending, SeaLevel } from "./CoastCharts";
import a from "./atlas.module.css";
import s from "./home.module.css";

const projects = [
  {
    id: "living",
    tag: "Urban economics",
    title: "Compare living costs",
    text: "Compare what’s left after rent and commuting in two places.",
    action: "Open calculator",
    url: "",
  },
  {
    id: "pollution",
    tag: "Environmental economics",
    title: "Pollution economics",
    text: "What would cleaner air be worth in your county?",
    action: "Test a scenario",
    url: "/pollution/economics",
  },
  {
    id: "sugar-study",
    tag: "Political economy",
    title: "The Politics of Sugar",
    text: "Who benefits from U.S. sugar policy, and who pays more?",
    action: "Explore sugar policy",
    url: "/projects/sugar-power",
  },
  {
    id: "housing",
    tag: "Institutions",
    title: "The Homelessness System",
    text: "Follow Alameda County funding to service providers.",
    action: "Trace the funding",
    url: "/projects/homelessness",
  },
];

function Research() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <section id="research" className={s.module + " " + s.research} aria-labelledby="research-title">
      <div id="projects" className={s.sectionHead}>
        <div>
          <div className={s.eyebrow}>Civic Intelligence Lab · Research</div>
          <h2 id="research-title">Featured research &amp; tools</h2>
        </div>
        <div id="investigations" className={s.plans}>
          <span className={s.pill}>5 proposed</span>
          <a id="emerging-investigations" className={s.link} href="/investigations">
            Explore all investigations <Arrow />
          </a>
        </div>
      </div>
      <div className={s.grid} id="networks">
        {projects.map((p) => (
          <article id={p.id} key={p.id} className={s.project}>
            <div className={s.eyebrow}>{p.tag}</div>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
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
          </article>
        ))}
      </div>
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
          <ShadowLink featured />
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
