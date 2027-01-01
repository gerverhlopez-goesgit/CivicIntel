"use client";
import { useState, useSyncExternalStore } from "react";
import CoastHeader from "../CoastHeader";
import { Arrow, Chevron } from "../Graphics";
import { images } from "./tiles";
import windows from "./windows.json";
import a from "../atlas.module.css";
import s from "./satellite.module.css";

const dates = ["Oct 26, 2023", "Oct 15, 2026"];
const widths = [2000, 1000, 400];
const zoomLabels = ["2 km", "1 km", "400 m"];
const source = "https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/";
const scenes = ["S2A_10SEG_20231026_0_L2A", "S2B_10SEG_20261015_0_L2A"];
const places = [
  {
    id: "ocean",
    name: "Ocean Beach",
    county: "San Francisco",
    look: "Trace the gold from the beach into the streets. The same label covers sand and pavement because both have little vegetation.",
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
    look: "Green marks vegetation above the beach. To measure the height of the bluff, you’d need elevation data.",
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
    look: "Slide left over the pier. A single square can include both the pier and the water, so parts of the pier disappear.",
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
function Composition({ record }: { record: (typeof windows)[number] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const total = (record.extent / 20) ** 2;
  const highlighted = selected === null ? null : colors[selected];
  const segments = colors.map(([key, name, color], index) => ({
    key,
    name,
    color,
    count: record[key],
    start: colors.slice(0, index).reduce((sum, [k]) => sum + record[k], 0),
  }));
  return (
    <div className={s.composition}>
      <div className={s.key} aria-live="polite">
        <span>{highlighted ? highlighted[1] : "Classified area"}</span>
        <span>
          {highlighted && record[highlighted[0]].toLocaleString("en-US") + " of "}
          {total.toLocaleString("en-US")} squares
        </span>
      </div>
      <svg
        className={s.stack}
        viewBox={`0 0 ${total} 1`}
        preserveAspectRatio="none"
        role="img"
        aria-label={segments
          .map(({ name, count }) => name + " " + count + " of " + total)
          .join(", ")}
      >
        {segments.map(({ key, color, start, count }, i) => (
          <rect
            key={key}
            x={start}
            y={0}
            width={count}
            height={1}
            fill={color}
            opacity={selected === null || selected === i ? 1 : 0.22}
          />
        ))}
      </svg>
      <div className={s.legend} role="group" aria-label="Highlight a class to see its pixel count">
        {segments.map(({ key, name, count, color }, i) => (
          <button
            key={key}
            type="button"
            aria-pressed={i === selected}
            onClick={() => setSelected(i === selected ? null : i)}
          >
            <i style={{ background: color }} />
            {name}
            <b>{((count * 100) / total).toLocaleString("en-US", { maximumFractionDigits: 2 })}%</b>
          </button>
        ))}
      </div>
    </div>
  );
}
function readSite() {
  const id = new URLSearchParams(location.search).get("site");
  return Math.max(
    0,
    places.findIndex((p) => p.id === id),
  );
}
function subscribe(fn: () => void) {
  window.addEventListener("satellite-site", fn);
  window.addEventListener("popstate", fn);
  return () => {
    window.removeEventListener("satellite-site", fn);
    window.removeEventListener("popstate", fn);
  };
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
        <div className={s.answers} role="group" aria-label="Choose the most useful evidence">
          {p.options.map((opt, i) => (
            <button key={opt} aria-pressed={i === answer} onClick={() => set(i)}>
              <span aria-hidden="true">{i === 0 ? "A" : "B"}</span>
              {opt}
            </button>
          ))}
        </div>
      </div>
      <div
        className={s.feedback}
        aria-live="polite"
        data-result={answer < 0 ? "ready" : answer === p.correct ? "correct" : "retry"}
      >
        <h3>
          {answer < 0
            ? "What records would help?"
            : answer === p.correct
              ? "Why that evidence helps"
              : "What the image leaves out"}
        </h3>
        <p>
          {answer < 0
            ? "Choose a starting point above to see which records you’d need next."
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
  const [split, move] = useState(52);
  // The three offshore specks lie near (64, 51) in the 200 × 200 natural-color tile.
  const [mark, setMark] = useState(false);
  const showSpecks = site.id === "ocean" && zoom === 0 && mode === 0 && year === 0;
  const marked = showSpecks && mark && split >= 39;
  const extent = widths[zoom];
  const pair = images[site.id];
  const left = mode ? pair[0][0] : pair[year][0];
  const right = mode ? pair[1][0] : pair[year][1];
  const sides = mode ? dates : ["Natural color", "Classification"];
  const recordFor = (dateIndex: number) =>
    windows.find(
      (w) =>
        w.site === site.id && w.date.startsWith(dateIndex ? "2026" : "2023") && w.extent === extent,
    )!;
  const grid = extent / 20;
  const selectedDates = mode ? [0, 1] : [year];
  const record = recordFor(year);
  const visible = split === 0 ? sides[1] : split === 100 ? sides[0] : "Split";
  function select(i: number) {
    setMark(false);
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
      <CoastHeader page="satellite" standalone={standalone} cameraSite={site.id} />
      <main className={a.container}>
        <section className={s.hero} id="compare">
          <div className={s.intro}>
            <div className={s.micro}>Sentinel-2 · {places.length} sites</div>
            <h1>Where does the beach end?</h1>
            <p className={s.lead}>
              {mode
                ? "Drag across the same stretch of coast to compare two October satellite passes."
                : "Drag the divider to see how a satellite image becomes a map of water, vegetation and other surfaces."}
            </p>
            <div className={s.places} role="group" aria-label="Study site">
              {places.map((p, i) => (
                <button key={p.id} aria-pressed={i === idx} onClick={() => select(i)}>
                  <span
                    aria-hidden="true"
                    style={{ backgroundImage: "url(" + images[p.id][0][0] + ")" }}
                  />
                  {p.name}
                </button>
              ))}
            </div>
            <div className={s.controls}>
              <Switch
                label="Compare"
                options={["Image vs. labels", "Two dates"]}
                value={mode}
                change={(i) => {
                  change(i);
                  setMark(false);
                  move(52);
                }}
              />
              {!mode ? (
                <Switch
                  label="Image date"
                  options={dates}
                  value={year}
                  change={(i) => {
                    setYear(i);
                    setMark(false);
                  }}
                />
              ) : (
                <div className={s.date}>
                  <time>{dates[0]}</time>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    aria-hidden="true"
                  >
                    <path d="M2 10h16M7 5l-5 5 5 5M13 5l5 5-5 5" />
                  </svg>
                  <time>{dates[1]}</time>
                </div>
              )}
            </div>
          </div>
          <div className={s.viewer}>
            <div className={s.bar}>
              <div>
                <strong>{site.name}</strong>
                <span className={s.county}>{site.county} County</span>
              </div>
              <Switch
                label="Area shown"
                options={zoomLabels}
                value={zoom}
                change={(i) => {
                  setZoom(i);
                  setMark(false);
                }}
              />
            </div>
            <div
              className={s.photo}
              style={
                {
                  "--split": split + "%",
                  "--size": (widths[0] / extent) * 100 + "%",
                } as React.CSSProperties
              }
            >
              <div
                role="img"
                aria-label={
                  site.name +
                  ", north up. " +
                  zoomLabels[zoom] +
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
              {split > 0 && split < 100 && (
                <div className={s.edge} aria-hidden="true">
                  <span>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
                    </svg>
                  </span>
                </div>
              )}
              {marked && <span className={s.locator} aria-hidden="true" />}
              <input
                type="range"
                min="0"
                max="100"
                value={split}
                onChange={(e) => {
                  move(Number(e.target.value));
                  if (Number(e.target.value) < 39) setMark(false);
                }}
                aria-label="Image divider"
                aria-valuetext={split + "% " + sides[0] + ", " + (100 - split) + "% " + sides[1]}
              />
            </div>
            <div className={s.sides} data-dates={!!mode} role="group" aria-label="Show full layer">
              {[sides[0], "Split", sides[1]].map((label, i) => (
                <button
                  key={label}
                  aria-label={label}
                  aria-pressed={visible === label}
                  onClick={() => {
                    move([100, 52, 0][i]);
                    if (i === 2) setMark(false);
                  }}
                >
                  {i === 1 && (
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <rect x="2" y="4" width="16" height="12" rx="2" />
                      <path d="M10 1v18" />
                    </svg>
                  )}
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className={s.insight}>
            <div className={s.hint} aria-live="polite">
              <strong>{mode ? "What changed?" : "What to look for"}</strong>
              {showSpecks ? (
                <>
                  <p>
                    Gold marks both sand and pavement. The red, green and blue specks offshore could
                    be one aircraft in motion. Sentinel-2 captures the colors a moment apart.
                  </p>
                  <button
                    type="button"
                    className={s.find}
                    aria-pressed={marked}
                    onClick={() => {
                      if (!marked && split < 39) move(52);
                      setMark(!marked);
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      aria-hidden="true"
                    >
                      <circle cx="10" cy="10" r="6" />
                      <path d="M10 1v5m0 8v5M1 10h5m8 0h5" />
                    </svg>
                    {marked ? "Hide marker" : "Locate specks"}
                  </button>
                </>
              ) : (
                <p>
                  {zoom === 2
                    ? mode
                      ? "Compare the white surf in each image. A different wave can move the line of foam even when the beach stays the same."
                      : "Each square spans 20 meters. Look along the water’s edge for squares that contain both surf and sand."
                    : mode
                      ? site.compare
                      : site.look}
                </p>
              )}
            </div>
            {mode ? (
              <p className={s.warning}>
                Tides and waves shift the visible waterline. Two images alone can’t tell us how much
                sand moved.
              </p>
            ) : (
              <Composition record={record} />
            )}
            <a
              className={s.countLink}
              href="#counts"
              onClick={() => {
                document.getElementById("counts")?.setAttribute("open", "");
              }}
            >
              {mode ? "Compare pixel counts" : "See pixel counts"} <Arrow />
            </a>
            <div className={s.refs}>
              <a className={a.inlineLink} href={home + "coast/cameras?site=" + site.id}>
                <span className={a.under}>Find cameras</span> <Arrow />
              </a>
              <a className={a.inlineLink} href="#sources">
                <span className={a.under}>Read methodology</span>
              </a>
              <a className={a.inlineLink} href="#costs">
                <span className={a.under}>Local costs</span>
                <Arrow />
              </a>
            </div>
          </div>
        </section>
        <div className={s.lessons}>
          <section className={s.learn} id="learn">
            <div>
              <div className={s.micro}>
                Remote sensing <b>/</b> Resolution
              </div>
              <h2>Four pixels, one label</h2>
              <p>
                Each image pixel is <b>10 m</b> across. The map assigns one label to a <b>20 m</b>{" "}
                square covering four pixels.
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
                Water and sand <b>/</b> Example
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
                    4 × 10 m pixels
                  </text>
                  <text x="300" y="169">
                    1 × 20 m square
                  </text>
                </g>
              </svg>
            </div>
          </section>
          <Info idx={idx} key={idx} />
        </div>
        <section id="sources" className={s.sources}>
          <div className={s.micro}>Sources and methods</div>
          <h2>How to read these images</h2>
          <details open>
            <summary>
              What am I looking at? <Chevron />
            </summary>
            <p>
              Contains modified Copernicus Sentinel data (<time>2023</time> and <time>2026</time>).
              Both images show tile <b>10SEG</b> from the Earth Search catalog with north at the
              top. Each side covers <b>{zoomLabels[zoom]}</b>. Zooming crops the same image around
              its center. It doesn’t add detail. The images share a grid, though small shifts in
              alignment can remain.
            </p>
            <div className={s.refs}>
              {dates.map((date, i) => (
                <a key={date} href={source + scenes[i]}>
                  <time>
                    Sentinel-2{i ? "B" : "A"} · {date}
                  </time>{" "}
                  <Arrow up />
                </a>
              ))}
            </div>
          </details>
          <details>
            <summary>
              Why are there colored dots offshore? <Chevron />
            </summary>
            <p>
              In the <time>Oct 26, 2023</time> Ocean Beach image, look in the upper left of the{" "}
              <b>2 km</b> view. Sentinel-2 sees red, green and blue at slightly different times and
              angles. A fast-moving object can appear in a different place in each band. Height can
              also shift its apparent position, an effect called parallax.
            </p>
            <p>
              The pattern is consistent with an aircraft. The image alone can’t identify the object.
            </p>
            <a href="https://eu-space.europa.eu/components/earth-observation-copernicus/image-of-the-day/parallax-effect-copernicus-sentinel-2-imagery">
              Copernicus · Parallax in Sentinel-2 images <Arrow up />
            </a>
          </details>
          <details id="counts">
            <summary>
              How many squares have each label? <Chevron />
            </summary>
            <p>
              {site.name} ·{" "}
              <b>
                {grid} × {grid}
              </b>{" "}
              squares. Counts cover the full view, including the area behind the divider.
            </p>
            <div className={s.counts}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Label</th>
                    {selectedDates.map((i) => (
                      <th scope="col" key={i}>
                        <time>{dates[i]}</time>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {colors.map(([k, name]) => (
                    <tr key={k}>
                      <th scope="row">{name}</th>
                      {selectedDates.map((i) => (
                        <td key={i}>{recordFor(i)[k].toLocaleString("en-US")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              We grouped the Sentinel-2 scene classification into water (6), little or no vegetation
              (5), vegetation (4), cloud or cloud shadow (3, 8, 9, 10) and other codes. A change in
              the number of water pixels cannot tell us how much land eroded.
            </p>
            <a href="https://sentiwiki.copernicus.eu/web/s2-processing">
              Copernicus · Scene classification <Arrow up />
            </a>
          </details>
          <details>
            <summary>
              Can we measure erosion here? <Chevron />
            </summary>
            <p>
              When waves carry sand away, the beach can erode. When sand builds up, scientists call
              that <strong>accretion</strong>. To measure change, compare repeated surveys at a
              fixed reference height. A bluff needs a separate record of its edge.
            </p>
            <div className={s.refs}>
              <a href={home + "coast/shoreline"}>
                Explore seven shorelines <Arrow />
              </a>
              <a href={home + "coast/surveys"}>
                Ocean Beach historical surveys <Arrow />
              </a>
              <a href="https://www.usgs.gov/glossary/coasts-glossary">
                USGS coastal glossary <Arrow up />
              </a>
            </div>
          </details>
        </section>
      </main>
      <footer className={a.container + " " + s.foot}>
        <a href={home + "#coastal-costs"}>
          Who pays for coastal protection? <Arrow />
        </a>
        <a href="#top">
          Back to top <Arrow />
        </a>
      </footer>
    </div>
  );
}
