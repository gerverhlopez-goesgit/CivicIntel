import { useEffect, useId, useRef, useState } from "react";
import { layers, source } from "./atlasData";
import { Unit } from "./Unit";
import s from "./community.module.css";

// Residents count only blocks inside this place. Both pollution measures describe the entire tract.
type Tract = [id: string, people: number, pm: number, burden: number, zip: string];
type Place = {id: string; name: string; kind: string; county: string; pop: number; rows: Tract[]};
type Geometry = [width: number, height: number, paths: string[]];
type Dimension = 2 | 3;
const people = (n: number) => n.toLocaleString("en-US");
const tidy = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f.'’ -]/g, "");
const tractNo = (id: string) => (Number(id.slice(-6))/100).toFixed(2).replace(/\.00$/, "");
const countyName = (p: Place) => p.county + (p.county.includes(",") ? " counties" : " County");
const kind = (p: Place) => p.kind === "CDP" ? "Census-designated place" : p.kind;
const tractName = (t: Tract) => "Tract " + tractNo(t[0]);
const mean = (p: Place, dim: Dimension) => p.rows.reduce((sum,t) => sum + t[1]*t[dim],0) / p.pop;
const shown = (n: number, d: Dimension) => n.toFixed(d === 2 ? 2 : 1);

async function read<T,>(name: string, signal: AbortSignal): Promise<T> {
  const res = await fetch("/community-v1/" + name + ".json", {signal});
  if (!res.ok) throw Error("Local data unavailable");
  return res.json();
}

type Option = {key: string; label: string; detail: string; terms: string};
function Picker({label, selected, options, pick}: {
  label: string; selected: Option; options: Option[]; pick: (id: string) => void;
}) {
  const id = useId();
  const [word, setWord] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const open = word !== null;
  const q = tidy(word || "");
  const choices = !open ? [] : !q ? options : options.filter(o => o.terms.includes(q)).sort((a,b) =>
    Number(tidy(b.label) === q) - Number(tidy(a.label) === q) ||
    Number(tidy(b.label).startsWith(q)) - Number(tidy(a.label).startsWith(q)));
  const current = choices[cursor];
  function start() { if (!open) { setWord(""); setCursor(0); } }
  function commit(choice: Option) {
    pick(choice.key);
    setWord(null);
    input.current?.blur();
  }
  useEffect(() => {
    if (open) document.getElementById(id + cursor)?.scrollIntoView({block:"nearest"});
  },[cursor, id, open, word]);
  return <div className={s.field}>
    <label htmlFor={id+"-input"}>{label}</label>
    <div>
      <input id={id+"-input"} role="combobox" aria-autocomplete="list" autoComplete="off"
        spellCheck={false} aria-expanded={open} aria-controls={open ? id : undefined} ref={input}
        aria-activedescendant={current ? id+cursor : undefined} placeholder={selected.label} value={word ?? selected.label}
        onClick={start} onFocus={start} onBlur={() => setWord(null)}
        onChange={e => { setWord(e.target.value); setCursor(0); }}
        onKeyDown={e => {
          if(e.key === "Escape"){ setWord(null); input.current?.select(); }
          if(e.key === "Enter" && current){ e.preventDefault(); commit(current); }
          if(e.key === "ArrowDown" || e.key === "ArrowUp"){
            e.preventDefault();
            if (!open) start();
            else setCursor(Math.max(0, Math.min(choices.length-1,cursor+(e.key==="ArrowDown"?1:-1))));
          }
        }}/>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
        <circle cx="8" cy="8" r="5.6"/><path d="m12.5 12.5 5 5"/>
      </svg>
      {open && <ul role="listbox" id={id} aria-label={label}>
        {choices.length ? choices.map((o,i) => <li role="option" key={o.key} id={id+i}
          aria-selected={o.key===selected.key} data-active={i===cursor}
          onMouseDown={e => e.preventDefault()} onClick={() => commit(o)}>
          {o.label}<span>{o.detail}</span>
        </li>) : <li role="option" aria-selected="false" aria-disabled="true">No match. Try a shorter search.</li>}
      </ul>}
    </div>
  </div>;
}

function LocalMap({place, dim, selected, pick}: {place: Place; dim: Dimension; selected: number; pick: (i: number) => void}) {
  const [geometry, setGeometry] = useState<Geometry>();
  const [failed, setFailed] = useState(false);
  const [attempt,retry] = useState(0);
  const selection = useRef<SVGPathElement>(null);
  const [zoom,setZoom] = useState<{area:number; box:string}>();
  const close = zoom?.area === selected;
  function toggleZoom(){
    if(close){ setZoom(undefined);return; }
    const bounds=selection.current?.getBBox();
    if(!bounds)return;
    const side=Math.max(16,Math.max(bounds.width,bounds.height)*2.2);
    setZoom({area:selected,box:[bounds.x+(bounds.width-side)/2,bounds.y+(bounds.height-side)/2,side,side].join(" ")});
  }
  const [hover,setHover] = useState<number>();
  useEffect(() => {
    const controller = new AbortController();
    read<Record<string, Geometry>>(String(Number(place.id)%24), controller.signal).then(data => {
      const g = data[place.id];
      if (!g || g[2].length !== place.rows.length) throw Error("No map");
      if (!controller.signal.aborted) setGeometry(g);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  },[place,attempt]);
  const colors = (dim === 2 ? layers.pm25 : layers.pollutionPercentile).colors;
  const values = place.rows.map(t => Number(shown(t[dim],dim)));
  const min = Math.min(...values), max = Math.max(...values);
  const color = (i: number) => min === max ? colors[2] : colors[Math.min(4,Math.floor(5*(values[i]-min)/(max-min)))];
  const t = place.rows[hover ?? selected];
  return <figure className={s.figure}>
    <figcaption><b>{place.name}</b><span>{people(place.rows.length)} {place.rows.length===1?"tract":"tracts"}</span></figcaption>
    <div className={s.map}>
      {failed ? <button onClick={() => {setFailed(false);retry(attempt+1);}}>Map unavailable. Retry</button> :
        geometry ? <svg viewBox={close ? zoom.box : `-16 -16 ${geometry[0]+32} ${geometry[1]+32}`} role="img"
          aria-label={place.name+" census tracts, darker areas have higher values. Use the tract search above to select an area."}
          fillRule="evenodd" onPointerLeave={() => setHover(undefined)}>
          {place.id==="06000" && !close &&
            <g className={s.bay} aria-hidden="true" pointerEvents="none">
              <text x="36" y="237">BAY</text>
              <path d="M177 220H255L304 269m-37 0h37v-37" fill="none" stroke="currentColor"
                strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
            </g>}
          {geometry[2].map((d,i) => <path key={i} d={d} fill={color(i)} stroke="white" strokeWidth=".7"
            vectorEffect="non-scaling-stroke" onClick={() => pick(i)}
            onPointerEnter={e => { if(e.pointerType==="mouse")setHover(i); }}/>)}
          {[hover,selected].map((n,i)=>n === undefined ? null : <path key={i} ref={i?selection:undefined} d={geometry[2][n]}
            stroke={i ? "var(--red)" : "var(--ink)"} fill="none" strokeLinejoin="round" pointerEvents="none"
            strokeWidth={i?2.8:1.6} vectorEffect="non-scaling-stroke"/>)}
        </svg> : "Drawing map…"}
    </div>
    {geometry && place.rows.length>1 && <button className={s.zoom} onClick={toggleZoom}>{close ? "Show whole place" : "Zoom to tract"}</button>}
    <div className={s.caption}><span>{tractName(t)}</span>
      <span>{shown(t[dim],dim)} {dim===2?<Unit/> : "· burden percentile"}</span></div>
    <div className={s.key}>{min===max ? "One displayed value" : <>
      <span>{shown(min,dim)}</span><div>{colors.map(c=><i key={c} style={{background:c}}/>)}</div><span>{shown(max,dim)}</span></>}
    </div>
    <p>{dim===2?"PM2.5 · 2022–2024":"Statewide burden percentile"} · Local color scale</p>
  </figure>;
}

function Area({place}: {place: Place}) {
  const [selected, setSelected] = useState(() => place.rows.reduce((best,t,i,rows) => t[1]>rows[best][1]?i:best,0));
  const [dim, setDim] = useState<Dimension>(2);
  const [guess,setGuess] = useState<string | null>(null);
  const t=place.rows[selected];
  const single=place.rows.length===1;
  const avg=mean(place,dim);
  const pm=mean(place,2), burden=mean(place,3);
  const direction=(d: Dimension,n: number) => Math.sign(Number(shown(t[d],d))-Number(shown(n,d)));
  const air=direction(2,pm), other=direction(3,burden);
  const revealed=guess!==null || single || other===0;
  const options=place.rows.map(row => ({
    key:row[0], label:tractName(row), detail:(row[4]?"ZIP "+row[4]+" · ":"")+row[0],
    terms:[tractName(row),row[0],row[4]].map(tidy).join(" ")
  }));
  const relation=(v:number)=>v>0?"higher than":v<0?"lower than":"the same as";
  function choose(i: number) {
    if(i===selected)return;
    setSelected(i);
    setGuess(guess!==null ? "" : null);
  }
  const result=useRef<HTMLDivElement>(null);
  function uncover(answer:string) {
    setGuess(answer);
    setDim(3);
    requestAnimationFrame(()=>result.current?.focus({preventScroll:true}));
  }
  return <>
    <Picker label="Census tract or ZIP" options={options} selected={options[selected]}
      pick={id=>choose(place.rows.findIndex(r=>r[0]===id))}/>
    <div className={s.workspace}>
      <LocalMap place={place} selected={selected} pick={choose} dim={dim}/>
      <div className={s.compare}>
        <div className={s.kicker}>{countyName(place)} · {kind(place)}</div>
        <h3>{single ? "One tract covers this community" : <>How does {tractName(t).toLowerCase()} compare?</>}</h3>
        <div className={s.code}><span>GEOID {t[0]}</span>{t[4] && <span>Approx. ZIP {t[4]}</span>}</div>
        <p><strong>{people(t[1])}</strong> of {place.name}’s <strong>{people(place.pop)}</strong> residents lived in this tract in <strong>2020</strong>.</p>
        {revealed && <div className={s.switcher} role="group" aria-label="Local measure">
          <button aria-pressed={dim===2} onClick={()=>setDim(2)}>PM2.5</button>
          <button aria-pressed={dim===3} onClick={()=>setDim(3)}>Pollution burden</button>
        </div>}
        <div className={s.chart} aria-live="polite">
          <div>{dim===2?"Fine particle pollution":"Pollution burden · percentile"}</div>
          {(single ? [t[dim]]:[t[dim],avg]).map((n,i)=>
            <div key={i} className={s.row}>
              <div><b>{i?place.name+" average":tractName(t)}</b><strong>{shown(n,dim)} {dim===2&&<Unit/>}</strong></div>
              <div aria-hidden="true"><i style={{width:(Number(shown(n,dim))/(dim===2?16:100)*100)+"%", background:i===1 && dim===3 ? "var(--pine)" : undefined}}/></div>
            </div>)}
        </div>
        {!revealed ? <div className={s.question}>
          <p>PM2.5 here is <b>{relation(air)}</b> the local average. How do you think the broader pollution burden compares?</p>
          <div>
            <button onClick={()=>uncover("Higher")}>Higher</button>
            <button onClick={()=>uncover("Lower")}>Lower</button>
            <button onClick={()=>uncover("")}>Show answer</button>
          </div>
        </div> : <div className={s.answer} ref={result} tabIndex={-1} role="status">
          {single ? <p>The place and tract estimates match because everyone here lives in one tract. Try a larger place to compare areas.</p> :
            <p>{guess && <b>{guess===(other>0?"Higher":"Lower")?"You got it. ":"You chose "+guess.toLowerCase()+". "}</b>}
              PM2.5 is {relation(air)} the local average. Pollution burden is {relation(other)} the local average. {air*other<0?"The comparison flips because the broader measure includes other exposures and environmental effects.":"The broader measure combines air, water and other indicators."}</p>}
          {other!==0 && !single && <button onClick={()=>{setGuess(null);setDim(2);}}>Try again</button>}
        </div>}
      </div>
    </div>
  </>;
}

function Explorer({places,id,setId}: {places: Place[]; id:string; setId:(id:string)=>void}) {
  const p=places.find(place=>place.id===id) || places[0];
  const options=places.map(o=>({key:o.id,label:o.name,detail:countyName(o)+" · "+kind(o),terms:tidy(o.name)}));
  return <div className={s.panel}>
    <div className={s.controls}>
      <Picker label="California city, town or community" selected={options[places.indexOf(p)]} options={options} pick={setId}/>
      <Area key={p.id} place={p}/>
    </div>
  </div>;
}

export default function Community({city,pick}:{city:string;pick:(id:string)=>void}) {
  const [places,setPlaces]=useState<Place[]>();
  const [attempt,retry]=useState(0);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    function load(){
      read<Place[]>("index",controller.signal).then(list=>{
        if(!list.length)throw Error("Empty");
        if(!controller.signal.aborted)setPlaces(list);
      }).catch(()=>{if(!controller.signal.aborted)setFailed(true);});
    }
    const target=document.getElementById("community");
    if(!target || !("IntersectionObserver" in window)){load();return ()=>controller.abort();}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load();}
    },{rootMargin:"750px"});
    observer.observe(target);
    return ()=>{controller.abort();observer.disconnect();};
  },[attempt]);
  return <section className={s.community} id="community">
    <div className={s.kicker}>Local data · CalEnviroScreen 5.0</div>
    <h2>Try this in your community</h2>
    <p>Find a place, then tap the map or search by tract or ZIP. Census tracts are small areas that can differ from the neighborhoods you know. <a className={s.lookup} href="https://geocoding.geo.census.gov/geocoder/geographies/address?form" target="_blank" rel="noopener noreferrer">Find your tract at Census.gov <svg width="14" height="14" viewBox="0 0 20 20" stroke="currentColor" fill="none" strokeWidth="1.8" aria-hidden="true"><path d="M4 16 16 4H5M16 4v11"/></svg></a></p>
    {places ? <Explorer places={places} id={city} setId={pick}/> : <div className={s.pending} role="status">{failed?
      <button onClick={()=>{setFailed(false);retry(attempt+1);}}>Couldn’t load local data. Retry</button>:"Loading community data…"}</div>}
    <details className={s.method}>
      <summary>Where do these local estimates come from?</summary>
      <p>We matched <strong>2020</strong> Census blocks to <strong>482</strong> cities and towns and <strong>1,125</strong> Census-designated places. The search covers populated places in that census. Some rural areas fall outside them. ZIP labels are approximate. The first tract shown has the most residents in that place.</p>
      <p>Each block gets its entire tract’s CalEnviroScreen estimate. We multiply that estimate by the block’s population and average over residents inside the place. A tract crossing a city boundary contributes only its local residents. Shading can include water inside those boundaries. The map simplifies those boundaries and shows populated portions. Darker shades show higher values within this place in five equal intervals. The scale changes between places.</p>
      <p>PM2.5 covers <strong>2022–2024</strong> excluding flagged wildfire smoke days. Burden uses multiple years. A tract at the 80th percentile ranks above about 80% of California tracts. The place value averages those percentiles. County comparisons above use a different population source, the American Community Survey. Neither estimate describes personal exposure or today’s air.</p>
      <div><a href={source}>State tract data (CSV)</a>
        <a href="https://www2.census.gov/programs-surveys/decennial/2020/data/01-Redistricting_File--PL_94-171/California/">Census population</a>
        <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2020.html">Census boundaries</a>
      </div>
    </details>
  </section>;
}
