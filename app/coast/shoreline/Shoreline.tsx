"use client";

import { useEffect, useState } from "react";
import CoastHeader from "../CoastHeader";
import { sites, sign, unit, total, assessment, oceanReport, csv } from "./sites";
import { Chart, Result, distance, years } from "./Movement";
import { Credit, Icon, SceneLink, StateMap, Viewer, info } from "./AtlasView";
import a from "../atlas.module.css";
import s from "./shoreline.module.css";

const download = "data:text/csv;charset=utf-8,%EF%BB%BF" + encodeURIComponent(csv());
function Methods() {
  return (
    <section className={s.block + " " + s.methods} id="methods">
      <div>
        <div className={s.eyebrow}>Sources and methods</div>
        <h2>How to read the numbers</h2>
        <p>
          Shorelines shift with waves, currents, storms and the supply of sand. The surveys show
          where the shoreline moved. They can’t tell us how much of that change climate caused.
        </p>
      </div>
      <div>
        <details open>
          <summary>How were the sites chosen?</summary>
          <p>
            For six beaches we selected a location where the U.S. Geological Survey recorded a
            regional extreme. Each regional average includes other stretches of shoreline. These
            seven places don’t represent the entire state.
          </p>
          <a href={assessment}>Hapke and colleagues · Tables 2, 6 and 9A–C ↗︎</a>
        </details>
        <details>
          <summary>What does a yearly rate mean?</summary>
          <p>
            USGS divided the change between two shoreline positions by the time between surveys. A
            negative value means the shoreline moved inland. Its path between the dates is unknown.
          </p>
          <p>
            The study estimates uncertainty of about ±0.4 m/yr for the short-term rates. Local
            conditions and the way surveyors identified the shoreline also matter.
          </p>
          <a href={assessment}>USGS · Tables 2 and 5 ↗︎</a>
        </details>
        <details id="estimate">
          <summary>How did we estimate distance?</summary>
          <p>
            We use 100 yards between goal lines (91.44 meters). At Mission Beach, 3.6 meters per
            year over 26 years gives about 94 meters. That distance describes how far the water’s
            edge shifted at one spot. To measure lost beach width, we’d also need to know how the
            inland edge moved.
          </p>
          <p>
            The annual rates are rounded. We use the regional survey years to illustrate distance.
            When the first year varies, we multiply by the shortest and longest possible intervals.
            The range reflects dates alone. The drawings show direction and sequence at each site,
            with no common distance scale.
          </p>
          <a href={assessment + "#page=13"}>USGS · Survey years by region ↗︎</a>
        </details>
        <details id="ocean-total">
          <summary>Why is Ocean Beach different?</summary>
          <p>
            USGS tracked the mean high water line from April 1998 to April 2006. It moved 2.7 meters
            seaward on average, even as one spot retreated 49.4 meters. Both values cover the full
            eight years.
          </p>
          <a href={oceanReport}>Barnard and colleagues · Chapter 2, p. 14 ↗︎</a>
        </details>
        <details id="image-sources">
          <summary>Map, photo and satellite credits</summary>
          <p>
            Markers show the approximate area in each image. The relief uses{" "}
            <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">
              Mapzen Terrain Tiles
            </a>{" "}
            with shaded elevations and seafloor contours (USGS, NOAA ETOPO1 and other contributors).
            Boundaries come from the{" "}
            <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2023.html">
              U.S. Census Bureau
            </a>
            .
          </p>
          <p>
            Photos show the surrounding beach or lagoon. We resized them, converted them to WebP and
            cropped the previews for display. Each photo keeps its listed license. Photo links open
            Wikimedia Commons.
          </p>
          <p>
            Contains modified Copernicus Sentinel data (2023, 2025). We cropped matching 10-meter
            true-color images to the same area. Dates link to the Earth Search scene records.
          </p>
          {sites.map((site) => (
            <div className={s.credit} key={site.slug}>
              <strong>{site.name}</strong>
              <Credit site={site} />
              <br />
              Sentinel-2 ·{" "}
              {info(site).scenes.map((scene) => (
                <span key={scene.id}>
                  <SceneLink scene={scene} />{" "}
                </span>
              ))}
            </div>
          ))}
        </details>
      </div>
    </section>
  );
}

export default function Shoreline({ standalone = false }: { standalone?: boolean }) {
  const [index, setIndex] = useState(() => {
    if (!standalone || typeof window === "undefined") return 6;
    const key = new URLSearchParams(window.location.search).get("site");
    const i = sites.findIndex((p) => p.slug === key);
    return i < 0 ? 6 : i;
  });
  const [viewer, setViewer] = useState<"photo" | "satellite" | null>(null);
  const t = sites[index];
  const base = standalone ? "https://civicintel.world/" : "/";
  useEffect(() => {
    function sync() {
      const idx = sites.findIndex(
        (p) => p.slug === new URLSearchParams(location.search).get("site"),
      );
      if (!standalone) setIndex(idx < 0 ? 6 : idx);
      if (["#image-sources", "#estimate", "#ocean-total"].includes(location.hash)) {
        const d = document.querySelector<HTMLDetailsElement>(location.hash);
        if (d) d.open = true;
      }
    }
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, [standalone]);
  function pick(i: number) {
    setIndex(i);
    if (!standalone) {
      const url = new URL(location.href);
      url.searchParams.set("site", sites[i].slug);
      url.hash = "";
      history.replaceState(history.state, "", url);
    }
  }
  function choose(i: number) {
    pick(i);
    document.getElementById("pick-" + sites[i].slug)?.focus({ preventScroll: true });
    document.getElementById("study-map")?.scrollIntoView({ block: "start" });
  }
  return (
    <div className={a.page + " " + s.root} id="top">
      <a className={a.skip} href="#study-map">
        Skip to map
      </a>
      <CoastHeader page="shoreline" standalone={standalone} />
      <main className={a.container}>
        <header className={s.intro} id="explore">
          <a className={s.status} href="#methods">
            <i /> USGS data <b>·</b> 1945–2006 surveys
          </a>
          <h1>How far has the shoreline moved?</h1>
          <div className={s.lead}>
            <p>Choose a beach to compare one stretch of shoreline with the coast around it.</p>
            <a href="#compare">
              Compare all seven beaches <Icon name="down" />
            </a>
          </div>
        </header>
        <div className={s.pair}>
          <StateMap index={index} pick={pick} open={setViewer} />
          <Result index={index} pick={pick} open={setViewer} />
        </div>
        <span className={a.sr} role="status">
          {t.name}, {years(t)}, {sign(t.local)} {unit(t)} {total(t) ? "total" : ""}.{" "}
          {distance(t).value} {t.local < 0 ? "inland" : "seaward"}.
        </span>
        <section className={s.context} id="cost">
          <div>
            <div className={s.eyebrow}>Local economics · {t.short}</div>
            <h2>{t.question}</h2>
            <a href={base + "#coastal-costs"}>
              Explore coastal costs <Icon name="forward" />
            </a>
          </div>
          <div>
            <p>{t.note}</p>
            <p>{t.records}</p>
          </div>
        </section>
        <Chart index={index} choose={choose} download={download} />
        <Methods />
      </main>
      <footer className={a.container + " " + s.foot}>
        <div>
          Analysis and graphics by <strong>Civic Intelligence Lab</strong>
          <span>
            Page updated <time dateTime="2027-01-01">Jan 1, 2027</time>
          </span>
        </div>
        <nav aria-label="More coastal research">
          <a href={base + "coast/surveys"}>Historical surveys</a>
          <a href={base + "coast/satellite"}>Satellite study</a>
          <a href="#top">Back to top ↑</a>
        </nav>
      </footer>
      {viewer && <Viewer mode={viewer} index={index} pick={pick} close={() => setViewer(null)} />}
    </div>
  );
}
