"use client";
import { useState, useSyncExternalStore } from "react";
import { Mark, Arrow } from "../Graphics";
import { images } from "./tiles";
import windows from "./windows.json";
import a from "../atlas.module.css";
import s from "./satellite.module.css";

const dates = ["Oct 26, 2023", "Oct 15, 2026"];
const source = "https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/";
const scenes = ["S2A_10SEG_20231026_0_L2A", "S2B_10SEG_20261015_0_L2A"];
const places = [
  {
    id: "ocean",
    name: "Ocean Beach",
    county: "San Francisco",
    look: "Follow the beach east into the street grid. Gold covers sand and pavement because the software groups both as land with little or no vegetation.",
    compare:
      "Find the streets on the right, then watch the surf as you slide. The streets give you a fixed reference. The foam changes with every wave.",
    question: "Which road segment needs protection?",
    options: ["The widest gold strip", "Repeated surveys beside the road"],
    correct: 1,
    explain:
      "Surveyors can track how the beach in front of each road segment changes. Pair those measurements with damage records to compare the costs of repair, protection and relocation.",
    need: "Beach surveys, road plans and maintenance invoices",
  },
  {
    id: "funston",
    name: "Fort Funston",
    county: "San Francisco",
    look: "Look for the green patches above the beach. The software labels those areas as vegetation. They can’t tell us how high the bluff stands.",
    compare:
      "Follow the bluff between the ocean and the lake. To measure retreat, survey the top edge of the bluff on both dates.",
    question: "What would a trail closure cost?",
    options: ["Detours and visitor counts", "The area colored green"],
    correct: 0,
    explain:
      "Count the people who would take a longer route and estimate the extra travel time. Include visitors who would skip the trip in a separate estimate.",
    need: "Trail closures, travel times and visitor surveys",
  },
  {
    id: "sharp",
    name: "Sharp Park",
    county: "San Mateo",
    look: "Find the pier just above the middle of the image. Slide the divider left. The pier nearly disappears because a single square can include both water and structure.",
    compare:
      "Use the pier as a landmark. Its brightness changes between images. A brighter pier tells us little about the condition of its supports.",
    question: "How much would pier repairs cost?",
    options: ["The pier’s color", "An inspection and a repair estimate"],
    correct: 1,
    explain:
      "An inspection identifies damaged components. A cost estimate prices the work. The city’s payment records show what it actually spent.",
    need: "Inspection reports, contracts and payments",
  },
  {
    id: "linda",
    name: "Linda Mar",
    county: "San Mateo",
    look: "Trace the curve of the bay. A straight line from west to east would cross the sand at a different angle along each bend.",
    compare:
      "Follow the band of white surf around the bay. Waves and tide can change how much dry sand you see in each image.",
    question: "Does beach width affect local sales?",
    options: ["Compare visits and spending over time", "Count the gold squares"],
    correct: 0,
    explain:
      "Check visits and local sales on comparable days. Account for weather, school holidays and nearby beaches that visitors might choose instead.",
    need: "Beach surveys, visitor counts and local sales records",
  },
] as const;
const colors = [
  ["w", "Water", "#22618a"],
  ["s", "Little or no vegetation", "#edc377"],
  ["v", "Vegetation", "#367254"],
  ["c", "Cloud or shadow", "#ae442e"],
  ["x", "Other", "#c7ced7"],
] as const;
function readSite() {
  const id = new URLSearchParams(location.search).get("site");
  return Math.max(
    0,
    places.findIndex((p) => p.id === id),
  );
}
function subscribe(fn: () => void) {
  window.addEventListener("satellite-site", fn);
  return () => window.removeEventListener("satellite-site", fn);
}
function Info({ idx }: { idx: number }) {
  const p = places[idx];
  const [answer, set] = useState(-1);
  return (
    <section className={s.lesson} id="costs">
      <div>
        <div className={s.micro}>
          Local economics <b>/</b> {p.name}
        </div>
        <h2>{p.question}</h2>
        <p>Which evidence would you start with?</p>
        <div className={s.answers}>
          {p.options.map((opt, i) => (
            <button key={opt} aria-pressed={i === answer} onClick={() => set(i)}>
              {opt}
            </button>
          ))}
        </div>
      </div>
      <div className={s.feedback} aria-live="polite">
        <h3>
          {answer < 0
            ? "From images to decisions"
            : answer === p.correct
              ? "That gives us a starting point."
              : "What the image leaves out"}
        </h3>
        <p>
          {answer < 0
            ? "A satellite shows what was visible during one pass. Choose an answer to see which local records could help with this decision."
            : p.explain}
        </p>
        {answer >= 0 && (
          <p>
            <strong>Records to check</strong>
            <br />
            {p.need}
          </p>
        )}
      </div>
    </section>
  );
}
function Switch({
  label,
  options,
  value,
  change,
}: {
  label: string;
  options: string[];
  value: number;
  change: (i: number) => void;
}) {
  return (
    <div role="group" aria-label={label} className={s.toggle}>
      {options.map((v, i) => (
        <button key={v} aria-pressed={i === value} onClick={() => change(i)}>
          {v}
        </button>
      ))}
    </div>
  );
}
export default function Satellite({ standalone = false }: { standalone?: boolean }) {
  const home = standalone ? "https://civicintel.world/" : "/";
  const current = useSyncExternalStore(subscribe, readSite, () => 0);
  const [local, setLocal] = useState<number | null>(null);
  const idx = local ?? current;
  const site = places[idx];
  const [mode, change] = useState(0);
  const [year, setYear] = useState(0);
  const [zoom, setZoom] = useState(0);
  const [split, move] = useState(62);
  const pair = images[site.id];
  const left = mode ? pair[0][0] : pair[year][0];
  const right = mode ? pair[1][0] : pair[year][1];
  const sides = mode ? dates : ["Natural color", "Classification"];
  const record = windows.find(
    (w) =>
      w.site === site.id &&
      w.date.startsWith(year ? "2026" : "2023") &&
      w.extent === (zoom ? 1000 : 2000),
  )!;
  const grid = zoom ? 50 : 100;
  const visible = split === 0 ? sides[1] : split === 100 ? sides[0] : "Split";
  function select(i: number) {
    if (standalone) {
      setLocal(i);
      return;
    }
    const url = new URL(location.href);
    url.searchParams.set("site", places[i].id);
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event("satellite-site"));
  }
  return (
    <div className={a.page + " " + s.root} id="top">
      <a className={a.skip} href="#compare">
        Skip to comparison
      </a>
      <header className={a.header}>
        <div className={a.container + " " + s.head}>
          <a href={home} className={a.brand}>
            <Mark />
            Civic Intelligence Lab
          </a>
          <nav aria-label="Satellite">
            <a className={a.under} href={home + "coast/surveys"}>
              Surveys
            </a>
            <a className={a.under} href="#costs">
              Local costs
            </a>
            <a className={a.under} href="#sources">
              Sources
            </a>
          </nav>
          <a
            className={a.primary + " " + a.headerLaunch}
            href={home + "coast/cameras?site=" + site.id}
          >
            Coastal cameras <Arrow />
          </a>
        </div>
      </header>
      <main className={a.container}>
        <section className={s.hero} id="compare">
          <div className={s.intro}>
            <div className={s.micro}>
              California coast <b>/</b> Sentinel-2
            </div>
            <h1>
              Where does the <span>beach end?</span>
            </h1>
            <p className={s.lead}>
              Drag the divider to compare{" "}
              {mode
                ? "two October views of the same coastline."
                : "a satellite image with the map that labels water, plants and other surfaces."}
            </p>
            <div className={s.places} role="group" aria-label="Study site">
              {places.map((p, i) => (
                <button key={p.id} aria-pressed={i === idx} onClick={() => select(i)}>
                  {p.name}
                </button>
              ))}
            </div>
            <Switch
              label="Compare"
              options={["Image vs. labels", "Two dates"]}
              value={mode}
              change={(i) => {
                change(i);
                move(62);
              }}
            />
            {!mode ? (
              <Switch label="Image date" options={dates} value={year} change={setYear} />
            ) : (
              <div className={s.date}>
                {dates[0]} <span>↔</span> {dates[1]}
              </div>
            )}
          </div>
          <div className={s.viewer}>
            <div className={s.bar}>
              <strong>{site.name}</strong>
              <Switch label="Area shown" options={["2 km", "1 km"]} value={zoom} change={setZoom} />
            </div>
            <div
              className={s.photo}
              style={
                { "--split": split + "%", "--size": zoom ? "200%" : "100%" } as React.CSSProperties
              }
            >
              <div
                role="img"
                aria-label={
                  site.name +
                  ", north up. " +
                  (zoom ? "One kilometer" : "Two kilometers") +
                  " on each side. " +
                  (mode
                    ? "Natural color for October 2023 and 2026."
                    : "Natural color and classification, " + dates[year] + ".")
                }
              >
                <div
                  key={right}
                  className={s.layer + " " + (!mode ? s.pixel : "")}
                  style={{ backgroundImage: "url(" + right + ")" }}
                />
                <div
                  className={s.layer + " " + s.left}
                  style={{ backgroundImage: "url(" + left + ")" }}
                />
              </div>
              <div className={s.edge} aria-hidden="true">
                <span>‹ ›</span>
              </div>
              <span className={s.north} aria-hidden="true">
                N ↑
              </span>
              <span className={s.scale} aria-hidden="true">
                {zoom ? "200" : "400"} m
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={split}
                onChange={(e) => move(Number(e.target.value))}
                aria-label="Image divider"
                aria-valuetext={split + "% " + sides[0] + ", " + (100 - split) + "% " + sides[1]}
              />
            </div>
            <div className={s.sides} role="group" aria-label="Show full layer">
              {[sides[0], "Split", sides[1]].map((label, i) => (
                <button
                  key={label}
                  aria-label={label}
                  aria-pressed={visible === label}
                  onClick={() => move([100, 62, 0][i])}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className={s.insight}>
            <div className={s.hint} aria-live="polite">
              <strong>{mode ? "What changed?" : "What to look for"}</strong>
              <p>{mode ? site.compare : site.look}</p>
            </div>
            {mode ? (
              <p className={s.warning}>
                Two dates alone can’t tell us how much sand moved. Check tides, waves and repeated
                surveys before drawing a shoreline.
              </p>
            ) : (
              <div className={s.legend}>
                {colors.map(([key, name, color]) => (
                  <span key={key}>
                    <i style={{ background: color }} />
                    {name}
                  </span>
                ))}
              </div>
            )}
            <div className={s.refs}>
              <a className={a.inlineLink} href={home + "coast/cameras?site=" + site.id}>
                <span className={a.under}>Find cameras</span> <Arrow />
              </a>
              <a className={a.inlineLink} href="#costs">
                <span className={a.under}>Explore local costs</span> ↓
              </a>
            </div>
          </div>
        </section>
        <section className={s.learn} id="learn">
          <div>
            <div className={s.micro}>
              Remote sensing <b>/</b> Resolution
            </div>
            <h2>Four pixels, one label</h2>
            <p>
              Each square in the natural-color image spans 10 meters. The classification assigns a
              single label to a 20-meter square covering the same ground as four image pixels.
            </p>
            <p>
              At the water’s edge, one square can contain surf and sand. A label for the whole
              square leaves out that detail.
            </p>
            <a href={home + "coast/surveys#tide-test"} className={a.inlineLink}>
              <span className={a.under}>Try the tide experiment</span> <Arrow />
            </a>
          </div>
          <div className={s.example}>
            <div className={s.micro}>
              Illustration <b>/</b> One 20 m square
            </div>
            <svg
              viewBox="0 0 380 175"
              role="img"
              aria-label="Four ten-meter squares with water and sand, grouped into one twenty-meter square labeled water. Example only."
            >
              <path fill="#edc377" d="M14 15h132v132H14z" />
              <path fill="#22618a" d="M14 15H123Q93 61 103 77T75 147H14Z" />
              <path d="M80 15V147M14 81H146" stroke="white" strokeWidth="3" />
              <path
                d="M168 81h44m-10-10 10 10-10 10"
                stroke="#111827"
                fill="none"
                strokeWidth="2"
              />
              <path fill="#22618a" d="M234 15h132v132H234z" />
              <g fontSize="14" fontWeight="600" textAnchor="middle">
                <text x="300" y="86" fill="white">
                  Water
                </text>
                <text x="80" y="169">
                  4 image pixels
                </text>
                <text x="300" y="169">
                  1 label
                </text>
              </g>
            </svg>
          </div>
        </section>
        <Info idx={idx} key={idx} />
        <section id="sources" className={s.sources}>
          <div className={s.micro}>Sources and methods</div>
          <h2>How to read these images</h2>
          <details open>
            <summary>What am I looking at?</summary>
            <p>
              Contains modified Copernicus Sentinel data (2023 and 2026). These are north-up views
              of tile 10SEG from the Earth Search catalog. The {zoom ? "1" : "2"} km view covers a
              square {zoom ? "one kilometer" : "two kilometers"} wide. The same map grid keeps the
              two dates aligned. Small differences in image position may remain.
            </p>
            <div className={s.refs}>
              {dates.map((date, i) => (
                <a key={date} href={source + scenes[i]}>
                  Sentinel-2{i ? "B" : "A"} · {date} ↗
                </a>
              ))}
            </div>
          </details>
          <details>
            <summary>How many squares have each label?</summary>
            <p>
              {site.name} · {dates[year]} · {grid} × {grid} squares. Counts cover the entire
              selected area, including the part behind the divider.
              {mode ? " Switch to Image vs. labels above to change the date." : ""}
            </p>
            <ul>
              {colors.map(([k, name]) => (
                <li key={k}>
                  {name} <strong>{record[k].toLocaleString("en-US")}</strong>
                </li>
              ))}
            </ul>
            <p>
              We grouped the Sentinel-2 scene classification into water (6), little or no vegetation
              (5), vegetation (4), cloud or cloud shadow (3, 8, 9, 10) and other codes. A change in
              the number of water pixels cannot tell us how much land eroded.
            </p>
            <a href="https://sentiwiki.copernicus.eu/web/s2-processing">
              Copernicus · Scene classification ↗
            </a>
          </details>
          <details>
            <summary>Can we measure erosion here?</summary>
            <p>
              When waves carry sand away, the beach can erode. When sand builds up, scientists call
              that <strong>accretion</strong>. To measure change, compare repeated surveys at a
              fixed reference height. A bluff needs a separate record of its edge.
            </p>
            <div className={s.refs}>
              <a href={home + "coast/shoreline"}>Explore seven shorelines →</a>
              <a href={home + "coast/surveys"}>Ocean Beach historical surveys →</a>
              <a href="https://www.usgs.gov/glossary/coasts-glossary">USGS coastal glossary ↗</a>
            </div>
          </details>
        </section>
      </main>
      <footer className={a.container + " " + s.foot}>
        <a href={home + "#coastal-costs"}>Who pays for coastal protection? →</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}
