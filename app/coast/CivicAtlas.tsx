"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import CoastStudy, { CoastFigure } from "./CoastStudy";
import CountyMap from "./CountyMap";
import CostComparison from "./CostComparison";
import { Arrow, City, Contours, Mark } from "./Graphics";
import { csv } from "./exportData";
import snapshot from "./county-snapshot.json";
import s from "./atlas.module.css";

const studies = [
  {
    slug: "cost-of-going-green",
    title: "The Cost of Going Green",
    topic: "San Francisco buildings",
  },
  {
    slug: "hidden-footprint-of-sugar",
    title: "The Hidden Footprint of Sugar",
    topic: "Agricultural production",
  },
  {
    slug: "price-of-clean-water",
    title: "The Price of Clean Water",
    topic: "Water infrastructure",
  },
  {
    slug: "real-cost-of-energy-transition",
    title: "The Cost of the Energy Transition",
    topic: "Energy policy",
  },
  { slug: "who-bears-the-burden", title: "Who Bears the Burden?", topic: "Environmental equity" },
];

const networks = [
  {
    slug: "sugar-power",
    title: "The Politics of Sugar",
    tag: "Political economy",
    summary: "Who benefits from U.S. sugar policy, and who pays more?",
    ratio: "16:9",
    subject: "Sugarcane fields or a sugar refinery",
    src: "",
    alt: "",
  },
  {
    slug: "homelessness",
    title: "The Homelessness System",
    tag: "Institutions",
    summary:
      "See which agencies fund homelessness services in Alameda County and who provides them.",
    ratio: "4:5",
    subject: "Alameda County housing or public infrastructure",
    src: "",
    alt: "",
  },
];

const filters = ["All", "Economy", "Environment", "Institutions"] as const;
export default function CivicAtlas({
  standalone = false,
  children,
}: {
  standalone?: boolean;
  children?: ReactNode;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const download = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const anchor = download.current;
    if (!standalone || !anchor) return;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    anchor.href = url;
    return () => URL.revokeObjectURL(url);
  }, [standalone]);
  const showAll = filter === "All";
  const showEconomy = showAll || filter === "Economy";
  const showEnvironment = showAll || filter === "Environment";
  const showInstitutions = showAll || filter === "Institutions";
  function url(path: string) {
    return standalone ? "https://civicintel.world" + path : path;
  }

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    function handleHash() {
      if (["#projects", "#networks", "#research"].includes(window.location.hash)) setFilter("All");
    }
    window.addEventListener("hashchange", handleHash);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    const targets = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!motion.matches && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              (entry.target as HTMLElement).dataset.reveal = "in";
              observer?.unobserve(entry.target);
            }
          }),
        { rootMargin: "0px 0px 24px 0px" },
      );
      targets.forEach((target) => {
        if (target.getBoundingClientRect().top > window.innerHeight) {
          target.dataset.reveal = "out";
          observer?.observe(target);
        }
      });
    }
    return () => {
      window.removeEventListener("hashchange", handleHash);
      observer?.disconnect();
      targets.forEach((t) => {
        t.dataset.reveal = "in";
      });
    };
  }, []);

  return (
    <div className={s.page} ref={root} id="top">
      <a className={s.skip} href="#main">
        Skip to content
      </a>
      <header
        className={s.header}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            menuButton.current?.focus();
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <div className={s.container + " " + s.headInner}>
          <a href="#top" className={s.brand} onClick={() => setOpen(false)}>
            <Mark />
            <span>Civic Intelligence Lab</span>
          </a>
          <button
            ref={menuButton}
            className={s.mobile}
            aria-controls="ci-menu"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            <svg
              width="22"
              height="22"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 22 22"
              aria-hidden="true"
            >
              <path d={open ? "M4 4l14 14M18 4 4 18" : "M2 5h18M2 11h18M2 17h18"} />
            </svg>
          </button>
          <nav
            id="ci-menu"
            className={s.nav}
            aria-label="Main"
            data-open={open}
            onClick={() => setOpen(false)}
          >
            <a href={children ? "#coastal-costs" : "#ocean-beach"} className={s.under}>
              {children ? "Who pays?" : "Ocean Beach"}
            </a>
            <a href={url("/coast/surveys")} className={s.under}>
              Surveys
            </a>
            <a href="#research" className={s.under}>
              Research
            </a>
            <a href={children ? "#atlas" : "#sources"} className={s.under}>
              {children ? "Air quality" : "Sources"}
            </a>
            <a href={children ? url("/coast/cameras") : "#atlas"} className={s.mobileAir + " " + s.under}>
              {children ? "Coastal cameras" : "Air quality map"}
            </a>
          </nav>
          <a className={s.primary + " " + s.headerLaunch} href={children ? url("/coast/cameras") : "#atlas"}>
            {children ? "Coastal cameras" : "Air quality map"} <Arrow />
          </a>
        </div>
      </header>

      <main id="main">
        <section id="main-content" className={s.hero} aria-labelledby="hero-title">
          <div className={s.container + " " + s.split}>
            <div className={s.intro}>
              <span className={s.status}>
                <i aria-hidden="true" /> {children ? "Coastal study" : "California Policy Atlas"} <b aria-hidden="true">·</b>{" "}
                <span>{children ? "San Francisco" : "v2.4"}</span>
              </span>
              <h1 id="hero-title">
                California’s
                <br />
                changing <span>coast.</span>
              </h1>
              <p>
                At San Francisco’s Ocean Beach, waves erode the bluff above a wastewater tunnel.
                What does it cost to protect the shoreline as sea levels rise?
              </p>
              <div className={s.actions}>
                <a className={s.primary} href="#costs">
                  See project costs <Arrow />
                </a>
                <a className={s.ghost} href="#sea-level">
                  Sea level scenarios
                </a>
              </div>
            </div>
            <CoastFigure />
          </div>
        </section>
        <div className={s.container}>
          <CoastStudy standalone={standalone} />
          {children}
          <section
            id="research"
            data-reveal=""
            className={s.section}
            aria-labelledby="research-title"
          >
            <span id="projects" className={s.alias} />
            <div className={s.sectionHead}>
              <h2 id="research-title">Research modules</h2>
              <div role="group" aria-label="Filter research" className={s.filters}>
                {filters.map((name) => (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={filter === name}
                    onClick={() => setFilter(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <span id="networks" className={s.alias} aria-hidden="true" />
            <div className={s.bento} data-filter={filter}>
              {showEconomy && (
                <button
                  type="button"
                  onClick={() => dialog.current?.showModal()}
                  aria-haspopup="dialog"
                  className={s.module + " " + s.urban}
                  aria-label="Launch module — Quantifying Welfare"
                >
                  <City />
                  <span className={s.blueTag}>Urban economics</span>
                  <span className={s.moduleTitle}>Quantifying Welfare</span>
                  <span className={s.moduleText}>
                    Where would you have more left after housing and transportation?
                  </span>
                  <span className={s.launch}>
                    <span className={s.under}>Launch module</span> <Arrow />
                  </span>
                </button>
              )}
              {showEnvironment && (
                <a
                  href={url("/pollution/economics")}
                  className={s.module + " " + s.eco}
                  aria-label="Launch module — Pollution Economics"
                >
                  <Contours />
                  <span className={s.greenTag}>Environmental economics</span>
                  <span className={s.moduleTitle}>Pollution Economics</span>
                  <span className={s.moduleText}>
                    Estimate the health benefits if PM2.5 fell in your county.
                  </span>
                  <span className={s.launch}>
                    <span className={s.under}>Launch module</span> <Arrow />
                  </span>
                </a>
              )}
              {networks.map(
                (n, i) =>
                  (i === 0 ? showEconomy : showInstitutions) && (
                    <article
                      key={n.slug}
                      data-reveal=""
                      className={s.network + " " + (i === 0 ? s.sugar : s.housing)}
                      id={i === 0 ? "sugar-study" : "housing"}
                    >
                      <div data-ratio={n.ratio} className={s.photo}>
                        {n.src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={n.src} alt={n.alt || n.subject} loading="lazy" />
                        ) : (
                          <>
                            <span>{n.ratio}</span>
                            <span>{n.subject}</span>
                          </>
                        )}
                      </div>
                      <div className={s.networkText}>
                        <span className={s.eyebrow}>{n.tag}</span>
                        <h3>
                          <a className={s.stretched} href={url("/projects/" + n.slug)}>
                            <span className={s.under}>{n.title}</span>
                          </a>
                        </h3>
                        <p>{n.summary}</p>
                        <div className={s.networkLinks}>
                          <a
                            className={s.inlineLink}
                            href={url("/projects/" + n.slug + "/network")}
                          >
                            <span className={s.under}>Open network</span> <Arrow up />
                          </a>
                          <a className={s.under} href={url("/projects/" + n.slug)}>
                            Read research
                          </a>
                        </div>
                      </div>
                    </article>
                  ),
              )}
            </div>
            <span className={s.sr} role="status">
              {showAll ? 4 : showEconomy ? 2 : 1} matching research{" "}
              {showEconomy ? "projects" : "project"}
            </span>
          </section>

          <section
            id="investigations"
            className={s.section}
            data-reveal=""
            aria-labelledby="investigations-title"
          >
            <span id="emerging-investigations" className={s.alias} />
            <div className={s.sectionHead}>
              <h2 id="investigations-title">Investigations in progress</h2>
              <a className={s.inlineLink} href={url("/investigations")}>
                <span className={s.under}>All investigations</span> <Arrow up />
              </a>
            </div>
            <div className={s.list}>
              {studies.map((study) => (
                <a key={study.slug} className={s.study} href={url("/investigations#" + study.slug)}>
                  <span className={s.eyebrow}>{study.topic}</span>
                  <span className={s.under}>{study.title}</span>
                  <Arrow up />
                </a>
              ))}
            </div>
          </section>

          <section
            id="air-quality"
            className={s.section + " " + s.airBlock}
            data-reveal=""
            aria-labelledby="air-title"
          >
            <div className={s.sectionHead}>
              <h2 id="air-title">California air quality</h2>
              <a className={s.inlineLink} href={url("/pollution")}>
                <span className={s.under}>Open the pollution atlas</span> <Arrow up />
              </a>
            </div>
            <div className={s.airSplit}>
              <CountyMap standalone={standalone} />
              <div id="methods" className={s.airMethods}>
                <span className={s.eyebrow}>Methodology</span>
                <h3 id="methods-title">How we calculate county averages</h3>
                <p>
                  We weight each census tract by its population. A tract with twice as many
                  residents contributes twice as much to the county average.
                </p>
                <p>
                  CalEnviroScreen 5.0 estimates fine particle levels (PM2.5) for 2022–2024,
                  excluding days with wildfire smoke. For pollution burden, we average each tract’s
                  statewide percentile. A county average can hide large differences between
                  neighborhoods.
                </p>
                <a className={s.inlineLink} href={url("/pollution/economics")}>
                  <span className={s.under}>Review valuation assumptions</span> <Arrow up />
                </a>
              </div>
            </div>
            <div id="data" className={s.airData}>
              <span className={s.eyebrow}>Data sources</span>
              <h3>California county data</h3>
              <span className={s.counter}>
                {snapshot.counties.length} counties · CalEnviroScreen 5.0
              </span>
              <p>
                The December 31, 2026 download includes both indicators for all 58 counties. The map
                shows past exposure. Estimating health costs takes a separate model.
              </p>
              <div className={s.dataActions}>
                <a
                  ref={download}
                  href={standalone ? undefined : "/coast/indicators.csv"}
                  download="CivicIntel_County_Indicators_2026-12-31.csv"
                  className={s.ghost}
                >
                  Download CSV
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 20 20"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" />
                  </svg>
                </a>
                <a className={s.under} href={snapshot.source}>
                  Source CSV
                </a>
              </div>
              <p className={s.credits}>
                Boundaries from{" "}
                <a className={s.under} href="https://github.com/topojson/us-atlas">
                  US Atlas
                </a>{" "}
                and{" "}
                <a className={s.under} href="https://github.com/topojson/world-atlas">
                  World Atlas
                </a>
                .
              </p>
            </div>
          </section>
        </div>
      </main>
      <footer id="about" className={s.footer}>
        <div className={s.mission}>
          <div className={s.container}>
            <p>Making invisible systems visible.</p>
            <a href={url("/about#approach")} className={s.inlineLink}>
              <span className={s.under}>Explore our research methodology</span> <Arrow />
            </a>
          </div>
        </div>
        <div className={s.container + " " + s.footLine}>
          <span>© 2026 Civic Intelligence Lab</span>
          <nav aria-label="Footer">
            <a href={url("/about")} className={s.under}>
              About
            </a>
            <a href="#research" className={s.under}>
              Research
            </a>
            <a href="#sources" className={s.under}>
              Sources
            </a>
          </nav>
        </div>
      </footer>
      <CostComparison dialog={dialog} />
    </div>
  );
}
