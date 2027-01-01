"use client";

import { useEffect, useRef, useState } from "react";
import TractPlot from "./TractPlot";
import PollutionStory from "./PollutionStory";
import Community from "./Community";
import { CountyPicker } from "./CountyPicker";
import { CountyView } from "./CountyView";
import { Unit } from "./Unit";
import { download, format, layers, median, parse, retrieved, saved, source,
  type County, type Metric, type Slot } from "./atlasData";
import s from "./atlas.module.css";

const icons = {
  arrow: "M4 12h16M13 5l7 7-7 7",
  external: "M5 19 19 5M5 5h14v14",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  chevron: "M5 9l7 7 7-7",
  swap: "M3 8h17l-4-4M21 16H4l4 4",
  search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15 15l6 6",
  sort: "M7 20V4m-4 4 4-4 4 4M17 4v16m-4-4 4 4 4-4",
  down: "M12 3v18l-6-6m6 6 6-6",
  up: "M12 21V3l-6 6m6-6 6 6",
  link: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7L10 6M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l3-3",
};
function Icon({ name = "arrow" }: { name?: keyof typeof icons }) {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>;
}
const metrics: Metric[] = ["pm25", "pollutionPercentile"];
const slots: Slot[] = ["A", "B"];
const initial = { A: "Alameda", B: "Fresno" };
function readQuery() {
  const params = new URLSearchParams(window.location.search);
  const county = (key: string) => saved.find(c => c.name.toLowerCase() === params.get(key)?.toLowerCase())?.name;
  const A = county("county") || initial.A;
  const B = county("compare");
  return {
    names: { A, B: B && A !== B ? B : A === initial.B ? initial.A : initial.B },
    metric: (params.get("metric") === "burden" ? "pollutionPercentile" : "pm25") as Metric,
  };
}
function updateQuery(names: typeof initial, metric: Metric) {
  const url = new URL(window.location.href);
  url.searchParams.set("county", names.A);
  url.searchParams.set("compare", names.B);
  url.searchParams.set("metric", metric === "pm25" ? "pm25" : "burden");
  window.history.replaceState(window.history.state, "", url);
}
function Share() {
  const [state, setState] = useState("Copy link");
  const [manual, setManual] = useState("");
  useEffect(() => {
    if (state === "Copy link") return;
    const timer = setTimeout(() => setState("Copy link"), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  async function share() {
    const url = new URL(window.location.href);
    url.hash = "map";
    try {
      await navigator.clipboard.writeText(url.href);
      setState("Copied");
    } catch { setManual(url.href); }
  }
  return <div className={s.share}>
    <button className={s.outline} onClick={share}><Icon name="link" /><span aria-live="polite">{state}</span></button>
    {manual && <input aria-label="Comparison link to copy" readOnly value={manual} autoFocus onFocus={e => e.target.select()} onBlur={() => setManual("")} />}
  </div>;
}

// Put one dot at each county's exact value. Only the vertical position changes to avoid overlaps.
function Distribution({ rows, metric, pair }: { rows: County[]; metric: Metric; pair: Record<Slot, County> }) {
  const mid = median(rows, metric);
  const sorted = [...rows].sort((a,b) => a[metric] - b[metric]);
  const lo = metric === "pm25" ? Math.floor(sorted[0][metric]) : 0;
  const hi = metric === "pm25" ? Math.max(lo + 1, Math.ceil(sorted[sorted.length - 1][metric])) : 100;
  const x = (n: number) => 10 + 380 * (n - lo) / (hi - lo);
  const last: number[] = [];
  const dots = sorted.map(c => {
    const left = x(c[metric]);
    const open = last.findIndex(prev => left - prev >= 11);
    const row = open === -1 ? last.length : open;
    last[row] = left;
    return { c, left, row };
  });
  const h = Math.max(66, last.length * 11 + 8);
  const value = format(mid,metric);
  return <figure className={s.distribution}>
    <figcaption><b>One dot per county</b><span>Median <strong>{value}{metric === "pm25" && <> <Unit /></>}</strong></span></figcaption>
    <svg viewBox={`0 0 400 ${h+24}`} role="img" aria-label={`Distribution of ${rows.length} county estimates. Median ${value} ${layers[metric].unit}. Blue is ${pair.A.name}, rust is ${pair.B.name}.`}>
      <path d={`M10 ${h}H390`} stroke="#cdd3da" />
      <path d={`M${x(mid)} 1V${h}`} stroke="#596674" strokeDasharray="3 3" strokeWidth="1.3"/>
      {dots.map(({ c, left, row }) => {
        const slot = c === pair.A ? "A" : c === pair.B ? "B" : "";
        return <circle key={c.name} cx={left} cy={h - 9 - row * 11} r={slot ? 5.7 : 4.1}
          fill={slot === "A" ? "var(--blue)" : slot === "B" ? "var(--red)" : "#bac6d2"}
          stroke={slot ? "white" : "none"} strokeWidth="1.3">
          <title>{[c.name, "·", format(c[metric],metric), layers[metric].unit].join(" ")}</title>
        </circle>;
      })}
      {[lo,(lo+hi)/2,hi].map(n => <text key={n} x={n === hi ? 395 : n === lo ? 5 : x(n)} y={h+19} textAnchor={n === hi ? "end" : n === lo ? "start" : "middle"}>{n}</text>)}
    </svg>
  </figure>;
}

function Takeaway({ pair: { A, B }, metric }: { pair: Record<Slot, County>; metric: Metric }) {
  const [hi, lo] = A[metric] >= B[metric] ? [A, B] : [B, A];
  const difference = hi[metric] - lo[metric];
  const particles = metric === "pm25";
  // The county with the lower concentration is the denominator, whichever slot it occupies.
  // Percentiles are compared in points, never as relative percentages.
  const percent = particles && lo.pm25 > 0 ? Math.round(100 * difference / lo.pm25) : null;
  return (
    <div className={s.takeaway} data-higher={hi === A ? "A" : "B"} aria-live="polite" aria-atomic="true">
      <h2>
        {difference === 0 ? (
          <>{A.name} and {B.name} have the same {particles ? "fine particle level" : "pollution burden score"}.</>
        ) : particles ? (
          <>{hi.name} has {percent !== null && <strong>{percent || "less than 1"}% </strong>}more fine particle pollution than {lo.name}.</>
        ) : (
          <>{hi.name} has a higher pollution burden than {lo.name}.</>
        )}
      </h2>
      <p>
        {particles ? <>The difference in average PM2.5 was <strong>{format(difference, metric)} <Unit /></strong> in <strong>2022–2024</strong>.</>
          : <>The gap is <strong>{format(difference, metric)} percentile points</strong> across multiple kinds of pollution, including air and water.</>}
      </p>
    </div>
  );
}

export default function Atlas() {
  const [city,setCity] = useState("06000");
  const [ranksOpen,showRanks] = useState(false);
  const revealRanks = () => showRanks(true);
  const [rows, setRows] = useState<County[]>(saved);
  const [names, setNames] = useState(initial);
  const [target, setTarget] = useState<Slot>("A");
  const [metric, setMetric] = useState<Metric>("pm25");
  const [status, setStatus] = useState<"loading" | "api" | "saved">("loading");
  const [attempt, retry] = useState(0);
  const [mapRevision, resetMap] = useState(0);
  useEffect(() => {
    const sync = () => {
      const query = readQuery();
      setNames(query.names);
      setMetric(query.metric);
    };
    sync();
    window.addEventListener("popstate",sync);
    return () => window.removeEventListener("popstate",sync);
  }, []);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 40000);
    fetch("/api/california-pollution", { signal: controller.signal })
      .then(r => { if (!r.ok) throw Error("Data unavailable"); return r.json(); })
      .then(parse)
      .then(next => { if (active) { setRows(next); setStatus("api"); } })
      .catch(() => { if (active) setStatus("saved"); })
      .finally(() => clearTimeout(timer));
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  },[attempt]);
  const pair = { A: rows.find(c => c.name === names.A)!, B: rows.find(c => c.name === names.B)! };
  function change(next: typeof initial, key: Metric, slot: Slot = target) {
    setNames(next);
    setMetric(key);
    setTarget(slot);
    updateQuery(next,key);
  }
  function swap() { change({ A: names.B, B: names.A }, metric); }
  function pick(name: string, slot: Slot) {
    const other = slot === "A" ? "B" : "A";
    change({ ...names, [slot]: name, [other]: names[other] === name ? names[slot] : names[other] }, metric, slot);
  }
  function jump() {
    document.getElementById("map")?.focus({ preventScroll: true });
    document.getElementById("map")?.scrollIntoView();
  }
  return <>
    <header className={s.lead}>
      <div>
        <div className={s.meta}><span className={s.pill}>Air &amp; environment</span>58 counties</div>
        <h1>California Pollution Atlas</h1>
        <p>Compare fine particles in the air, then see how the picture changes when you include drinking water and other sources of pollution.</p>
      </div>
      <div className={s.actions}>
        <a className={s.textLink} href="#community">Find your community <Icon name="down"/></a>
        <a className={s.textLink} href="#counties">All counties <Icon name="down"/></a>
        <a className={s.textLink} href="#methods">How to read the data <Icon name="down"/></a>
      </div>
    </header>

    <section className={s.tool} id="map" aria-label="Compare two counties" tabIndex={-1}>
      <div className={s.toolbar} role="group" aria-label="Atlas controls">
        <div className={s.tabs} role="group" aria-label="Map measure">
          {metrics.map(k => <button key={k} aria-pressed={metric === k} onClick={() => change(names,k)}>{layers[k].label}</button>)}
        </div>
        <div className={s.tools}>
          <Share key={names.A + names.B + metric} />
          <button className={s.outline} onClick={() => download(rows,status === "api")}>
            <Icon name="download"/>Download CSV
          </button>
        </div>
      </div>
      <div className={s.split}>
        <div className={s.readout}>
          <Takeaway pair={pair} metric={metric}/>
          <div className={s.pair}>
            {slots.map(slot => (
              <CountyPicker key={slot} slot={slot} county={pair[slot]} rows={rows} metric={metric}
                active={target === slot} onMap={() => setTarget(slot)} onPick={name => pick(name,slot)} />
            ))}
          </div>
          <div className={s.inline}>
            <p>Search by name or tap the map to change {target}.</p>
            <button className={s.outline} onClick={swap}><Icon name="swap"/>Swap counties</button>
          </div>
        </div>
        <CountyView key={mapRevision} rows={rows} metric={metric} target={target} pair={pair} select={name => pick(name,target)} />
        <div className={s.context}>
          <TractPlot pair={pair} metric={metric}>
            <Distribution rows={rows} metric={metric} pair={pair}/>
          </TractPlot>
          <a className={s.textLink} href="/pollution/economics">What could cleaner air be worth? <Icon /></a>
        </div>
      </div>
    </section>
    <PollutionStory pick={setCity} open={ranksOpen} reveal={revealRanks}/>
    <Experiments reveal={revealRanks} rows={rows} compare={(next,key) => { resetMap(n => n + 1); change(next,key,"A"); jump(); }}/>
    <Community city={city} pick={setCity}/>
    <Directory rows={rows} key={metric} metric={metric} open={name => { pick(name,target); jump(); }} target={target} />
    <Methods status={status} retry={() => { setStatus("loading"); retry(attempt+1); }}/>
  </>;
}

const totalPeople = 1000;
const perDot = 25;
const dots = totalPeople / perDot;

function Neighborhoods({ people }: { people: number }) {
  const left = people / perDot;
  return (
    <div className={s.neighbors} aria-hidden="true">
      {Array.from({length: dots}, (_, i) => {
        // Number the second group from the opposite end. Moving the slider one
        // step transfers exactly one resident group, leaving the others still.
        const low = i < left;
        const index = low ? i : dots - 1 - i;
        return <i key={i} data-side={low ? "low" : "high"} style={{
          left: ((low ? 5.75 : 55.75) + (index % 8) * 5.5) + "%",
          top: (14 + 18 * Math.floor(index / 8)) + "%",
        }} />;
      })}
    </div>
  );
}

type Comparison = (names: typeof initial, key: Metric) => void;

// Keep keyboard focus on the new question or answer when the controls change.
function usePrediction() {
  const [guess, setGuess] = useState<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const revealed = guess !== null;
  function reveal(answer: string | null) {
    setGuess(answer);
    requestAnimationFrame(() => {
      const heading = title.current;
      if (!heading) return;
      heading.focus({preventScroll:true});
      if (heading.getBoundingClientRect().top < 8) heading.scrollIntoView({block:"start"});
    });
  }

  return {title, guess, revealed, reveal};
}

function RankingLesson({rows, compare, revealStory}: {rows: County[]; compare: Comparison; revealStory:()=>void}) {
  const {title, guess, revealed, reveal} = usePrediction();
  const [metric, setMetric] = useState<Metric>("pm25");
  const counties = ["Tulare", "Imperial"].map(name => rows.find(c => c.name === name)!);
  const [tulare, imperial] = counties;
  const rank = (c: County, key: Metric) => 1 + rows.filter(row => row[key] > c[key]).length;
  const higher = (key: Metric) => tulare[key] === imperial[key] ? null :
    tulare[key] > imperial[key] ? tulare.name : imperial.name;
  const particles = higher("pm25");
  const burden = higher("pollutionPercentile");
  const max = Math.max(...rows.map(c => c[metric]));

  function show(answer: string | null) {
    setMetric(answer === null ? "pm25" : "pollutionPercentile");
    reveal(answer);
  }

  return (
    <article className={s.lesson}>
      <div className={s.kicker}>01 · {revealed ? "The result" : "Make a prediction"}</div>
      <h3 ref={title} tabIndex={-1}>
        {!revealed ? "Will the ranking change?" : burden ? (particles && particles !== burden ? "The ranking flips." : burden + " has the higher pollution burden.") : "The two counties tie."}
      </h3>
      {!revealed ? (
        <p>PM2.5 measures how much fine particle pollution is in the air. {particles
          ? <><b>{particles}</b> has the higher average.</>
          : "These two counties have the same average."}</p>
      ) : (
        <p>
          {guess && <>{guess === burden ? "You got it. " : "You picked " + guess + ". "}</>}
          {particles && burden && particles !== burden
            ? <><b>{particles}</b> ranks higher for fine particles. <b>{burden}</b> ranks higher for pollution burden. Switch between the two measures to compare.</>
            : "Fine particles are just one part of the broader measure."}
        </p>
      )}

      {revealed && (
        <div className={s.tabs} role="group" aria-label="Experiment measure">
          {metrics.map(key => <button key={key} type="button" aria-pressed={metric === key}
            onClick={() => setMetric(key)}>{layers[key].label}</button>)}
        </div>
      )}

      <div aria-live="polite" aria-atomic="true" className={s.rankings}>
        <div className={s.scaleTitle}>
          <b>{metric === "pm25" ? "Fine particles (PM2.5)" : "Pollution burden"}</b>
          <span>Rank 1 = highest</span>
        </div>
        {counties.map(c => (
          <div className={s.demoBar} key={c.name}>
            <div className={s.inline}>
              <span>{c.name}<small>#{rank(c,metric)} of {rows.length}</small></span>
              <strong>{format(c[metric],metric)} <Unit metric={metric} /></strong>
            </div>
            <div aria-hidden="true" className={s.track}>
              <i style={{width: (max ? 100*c[metric]/max : 0) + "%", background: metric === "pm25" ? "var(--blue)" : "var(--pine)"}}/>
            </div>
          </div>
        ))}
      </div>

      {!revealed ? (
        <div className={s.predict}>
          <h4>Which county do you think has the higher overall pollution burden?</h4>
          <p>Now include other kinds of pollution, such as contaminants in drinking water. Pick a county to see the result.</p>
          <div role="group" aria-label="Predict which county has the higher pollution burden">
            {counties.map(c => <button type="button" className={s.outline} key={c.name} onClick={() => show(c.name)}>{c.name}</button>)}
          </div>
          <button className={s.textLink} type="button" onClick={() => show("")}>Show answer <Icon /></button>
        </div>
      ) : (
        <div className={s.explanation}>
          <p><b>Why can the ranking change?</b> PM2.5 measures one kind of air pollution. The broader score also includes drinking water and other exposures. <a href="#rank-change" onClick={revealStory} className={s.guideLink}>See what differs between these counties</a>.</p>
          <div className={s.inline}>
            <button className={s.textLink} type="button" onClick={() => compare({ A: tulare.name, B: imperial.name },metric)}>See both on the map <Icon /></button>
            <button className={s.textLink} type="button" onClick={() => show(null)}>Try again</button>
          </div>
        </div>
      )}
    </article>
  );
}

const moves = ["Rise", "Stay the same", "Fall"] as const;
const startingHigh = 300;
const arriving = 400;
const average = (high: number) => ((totalPeople - high) * 6 + high * 10) / totalPeople;
const countPeople = (n: number) => n.toLocaleString("en-US") + " people";

function PopulationLesson() {
  const {title, guess, revealed, reveal} = usePrediction();
  const [high, setHigh] = useState(startingHigh);
  const low = totalPeople - high;
  const [exploring, setExploring] = useState(false);
  function move(residents: number) {
    setExploring(true);
    setHigh(residents);
  }
  const answer = average(high).toFixed(2);
  function choose(prediction: typeof moves[number] | "" | null) {
    setExploring(false);
    setHigh(prediction === null ? startingHigh : startingHigh + arriving);
    reveal(prediction);
  }

  return (
    <article className={s.lesson} id="neighborhoods">
      <div className={s.kicker}>02 · {revealed ? exploring ? "Explore" : "The result" : "Make a prediction"}</div>
      <h3 ref={title} tabIndex={-1}>
        {!revealed ? "Why neighborhood size matters" : exploring ? "Where do people live?" : "The average rises."}
      </h3>
      {!revealed ? (
        <p>Imagine a county with <strong>1,000</strong> people and two neighborhoods. Each dot represents <strong>{perDot}</strong> people.</p>
      ) : exploring ? (
        <p>Each dot represents <strong>{perDot}</strong> people. The air stays the same in both neighborhoods as you move people between them.</p>
      ) : (
        <p>{guess && (guess === "Rise" ? "You got it. " : guess === "Fall" ? "You predicted a drop. " : "You predicted no change. ")}
          Moving <strong>{arriving}</strong> people changed the average from <strong>{average(startingHigh).toFixed(2)}</strong> to <strong>{answer} <Unit /></strong>.</p>
      )}
      <div className={s.formula}>
        <span>County average · PM2.5</span>
        <strong aria-live="polite" aria-atomic="true">{answer} <Unit /></strong>
      </div>
      <div>
        <div className={s.neighborhoods}>
          <span>6 <Unit /><b>{countPeople(low)}</b></span>
          <span>10 <Unit /><b>{countPeople(high)}</b></span>
        </div>
        <Neighborhoods people={low}/>
        {revealed && (
          <label className={s.mover}>
            <input type="range" aria-label="People living in the higher pollution neighborhood"
              aria-valuetext={countPeople(high) + " at 10 micrograms per cubic meter, " + countPeople(low) + " at 6"}
              min="0" max={totalPeople} step={perDot} value={high} onChange={e => move(Number(e.target.value))} />
            <span aria-hidden="true"><span>More at 6</span><span>More at 10</span></span>
          </label>
        )}
      </div>
      {!revealed ? (
        <div className={s.predict}>
          <h4>What happens to the county average?</h4>
          <p><strong>{arriving}</strong> people move from the cleaner neighborhood to the more polluted one. Air quality stays the same in each place.</p>
          <div role="group" aria-label="Predict the change in the average" className={s.choices}>
            {moves.map(choice => <button key={choice} type="button" className={s.outline} onClick={() => choose(choice)}>{choice}</button>)}
          </div>
          <button className={s.textLink} type="button" onClick={() => choose("")}>Show answer <Icon /></button>
        </div>
      ) : (
        <div className={s.explanation}>
          <p><b>Every person counts equally.</b> {high === low
            ? <>With half the people in each neighborhood, the average is halfway between <strong>6</strong> and <strong>10</strong>.</>
            : <>More people live at <strong>{high > low ? 10 : 6} <Unit /></strong>, so the average {high === 0 || low === 0 ? "equals that level" : "is closer to that level"}.</>} Move the slider to test another split.</p>
          <div className={s.inline}>
            <button className={s.textLink} type="button" onClick={() => move(totalPeople / 2)} disabled={high === low}>
              <Icon name="swap"/>Split equally
            </button>
            <button className={s.textLink} type="button" onClick={() => choose(null)}>Try again</button>
          </div>
        </div>
      )}
    </article>
  );
}

function Experiments({rows, compare, reveal}: {rows: County[]; compare: Comparison; reveal:()=>void}) {
  return <section className={s.section} id="learn">
    <h2>Two quick experiments</h2>
    <div className={s.lessons}>
      <RankingLesson revealStory={reveal} rows={rows} compare={compare}/>
      <PopulationLesson/>
    </div>
  </section>;
}

type SortKey = Metric | "name";
function Directory({ rows, metric, open, target }: {
  rows: County[]; metric: Metric; open: (name: string) => void; target: Slot;
}) {
  const [search,setSearch] = useState("");
  const [all,setAll] = useState(false);
  const [key,sort] = useState<SortKey>(metric);
  const [asc,ascending] = useState(false);
  const matching = rows.filter(c => c.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a,b) => (asc ? 1 : -1) * (key === "name" ? a.name.localeCompare(b.name) : a[key] - b[key]));
  const show = all || search.trim() !== "";
  const max = Math.max(1,...rows.map(c => c.pm25));
  // Always use every county for the reference, even when only a few rows are visible.
  const middle = median(rows, "pm25");
  const marker = (100 * middle / max) + "%";
  function header(k: SortKey, name: string, unit?: React.ReactNode) {
    return <th scope="col" aria-sort={key === k ? asc ? "ascending" : "descending" : "none"}>
      <button onClick={() => { sort(k); ascending(k === key ? !asc : k === "name"); }}>
        <span>{name}{unit && <small>{unit}</small>}</span>
        <Icon name={key === k ? asc ? "up" : "down" : "sort"}/>
      </button>
    </th>;
  }
  return <section className={s.section} id="counties">
    <div className={s.kicker}>County data</div>
    <div className={s.headRow}>
      <h2>All <span className={s.count}>58</span> counties</h2>
      <label className={s.search}><Icon name="search" /><input type="search" placeholder="Find a county" aria-label="Find a county"
        value={search} onChange={e => setSearch(e.target.value)} /></label>
    </div>
    <div className={s.tableIntro}>
      <p>Sort by column or select a county to set it as <strong>{target}</strong> on the map.</p>
      <span className={s.medianKey}>PM2.5 median <strong>{format(middle,"pm25")} <Unit /></strong></span>
    </div>
    <div className={s.directory}>
      <table aria-label="California county estimates">
        <thead><tr>{header("name","County")}{header("pm25","PM2.5",<Unit />)}{header("pollutionPercentile","Burden","Mean percentile")}</tr></thead>
        <tbody>{matching.slice(0, show ? matching.length : 5).map(c => <tr key={c.name}>
          <th scope="row">
            <button aria-label={c.name + ", set as " + target} onClick={() => open(c.name)}>
              {c.name}<span className={s.setAs} data-slot={target}>Set as {target}</span>
            </button>
          </th>
          {metrics.map(k => <td key={k}>
            <div>
              <span className={s.track} aria-hidden="true">
                <i style={{ background: k === "pm25" ? "var(--blue)" : "var(--pine)",
                  width: (100*c[k]/(k === "pm25" ? max : 100)) + "%" }} />
                {k === "pm25" && <span className={s.reference} style={{ left: marker }} />}
              </span>
              <strong>{format(c[k],k)}</strong>
            </div>
          </td>)}
        </tr>)}</tbody>
      </table>
      {search.trim() ? <div className={s.results}><span role="status">{matching.length} {matching.length === 1 ? "match" : "matches"}</span>
        <button onClick={() => setSearch("")}>Clear search</button></div> :
        <button className={s.expand} aria-expanded={all} onClick={() => {
          if (all) document.getElementById("counties")?.scrollIntoView();
          setAll(!all);
        }}>{all ? "Show five counties" : "Show all 58 counties"}<Icon name="chevron" /></button>}
    </div>
  </section>;
}

function Methods({status, retry}: {status: "loading" | "api" | "saved"; retry: () => void}) {
  return <section id="methods" className={s.section}>
    <div className={s.kicker}>Methods &amp; sources</div>
    <h2>How to read the data</h2>
    <div className={s.notes}>
      <details>
        <summary>Where do these numbers come from?<Icon name="chevron"/></summary>
        <p>We use California’s CalEnviroScreen 5.0 data to compare counties. These are historical estimates, so they can’t tell you about today’s air.</p>
        <p>Areas with more residents count more toward their county’s average. That’s called a population-weighted estimate. Each county counts once when we find the middle value across all counties.</p>
        <div className={s.status} role="status">
          <span>{status === "api" ? "Source · OEHHA via the Lab's county API" : <>Saved data · {retrieved} {status === "loading" ? "· Checking source…" :
            <>· Update unavailable <button onClick={retry}>Retry</button></>}</>}</span>
          <span>Population-weighted estimates · No live readings</span>
        </div>
      </details>
      <details><summary>What does PM2.5 measure?<Icon name="chevron"/></summary>
        <p>These airborne particles measure 2.5 micrometers or less across. A value of <strong>7.30 <Unit /></strong> means an average of <strong>7.30</strong> micrograms per cubic meter of air. California’s Office of Environmental Health Hazard Assessment (OEHHA) combined satellite and monitoring data for <strong>2022–2024</strong> and excluded days flagged for wildfire smoke. For the percentage comparison, we divide the gap by the lower of the two concentrations and round to the nearest whole percent.</p>
        <a href="https://oehha.ca.gov/calenviroscreen/fact-sheet/air-quality-pm25" className={s.textLink}>OEHHA’s PM2.5 guide <Icon name="external"/></a>
      </details>
      <details><summary>What goes into pollution burden?<Icon name="chevron"/></summary>
        <p>CalEnviroScreen combines exposure indicators with environmental effects, giving the effects group half as much weight. Indicators span different years. We average each census tract’s statewide pollution burden percentile using its population. A value of <strong>75.3</strong> does not mean <strong>75.3%</strong> of residents are exposed or that the county outranks <strong>75.3%</strong> of counties.</p>
        <a href="https://oehha.ca.gov/calenviroscreen/scoring-model" className={s.textLink}>OEHHA’s scoring model <Icon name="external"/></a>
      </details>
      <details><summary>How are the county figures calculated?<Icon name="chevron"/></summary>
        <p>For each measure we multiply each valid tract value by its population (ACS2024Pop), sum those products and divide by the population included. We omit tracts with a missing value or no positive population for that measure. These Lab estimates can hide differences within a county.</p>
        <p>In Hidden inequality each dot represents a census tract with residents. Dot area is proportional to its estimated population. The two counties share a scale, which adjusts when you change counties. Dashes mark each population-weighted county mean. The plot uses the July 2026 CalEnviroScreen 5.0 release. Hover, tap or use the arrow keys to inspect a tract. The upper and lower dots are separated for readability. Only their horizontal positions measure pollution.</p>
        <p>The dashed lines mark the median across all 58 counties, even when the table is filtered. Each county counts once. The bar chart in the table starts at zero and ends at the highest PM2.5 value or 100 for burden. In the county ranking experiment, the county with the highest value fills the bar. Counties with the same displayed value share a rank. Map colors group values for comparison. The numbers below the colors mark where each higher band begins. These breaks have no regulatory meaning.</p>
        <a href={source} className={s.textLink}>Original tract data · CSV <Icon name="external"/></a>
      </details>
    </div>
    <footer className={s.footer}><a href="#top">Civic Intelligence Lab <Icon name="up"/></a>
      <span>Geography · <a href="https://github.com/topojson/us-atlas">U.S. Census Bureau <Icon name="external"/></a> / <a href="https://github.com/topojson/world-atlas">Natural Earth <Icon name="external"/></a></span>
    </footer>
  </section>;
}
