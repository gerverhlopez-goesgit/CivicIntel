"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { layers, source } from "./atlasData";
import data from "./storyData.json";
import { Unit } from "./Unit";
import s from "./pollutionStory.module.css";

const steps = [
  {id:"particle-size", tab:"Size", topic:"The scale", title:"What is fine particle pollution?", figure:"How small is PM2.5?"},
  {id:"community-health", tab:"Health", topic:"The community", title:"How can pollution affect a community?", figure:"Air in two California cities"},
  {id:"pollution-burden", tab:"Burden", topic:"The wider picture", title:"What is pollution burden?", figure:"Two cities, broader measure"},
  {id:"rank-change", tab:"Rankings", topic:"The comparison", title:"Why can a county’s ranking change?", figure:"Tulare and Imperial counties"},
];
const [sf,la] = data.cities;
const [tulare,imperial] = data.counties;
const two = (n:number)=>String(n+1).padStart(2,"0");

function Arrow({external=false}:{external?:boolean}) {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={external?"M4 16 16 4 M5 4H16V15":"M3 10H17M11 4L17 10L11 16"}/>
  </svg>;
}

function Citation({url,children}:{url:string;children:ReactNode}) {
  return <a className={s.link} href={url} target="_blank" rel="noopener noreferrer">{children}<Arrow external/></a>;
}

function SizeDiagram() {
  const {hair,fine,centers,radius,contours}=data.scale;
  return <svg className={s.drawing} viewBox="0 0 540 328" role="img" aria-label="A human hair 70 micrometers across is as wide as 28 particles of 2.5 micrometers in a row.">
    <circle cx="158" cy="159" r="126" fill="#f7e5d1" stroke="#ad7452" strokeWidth="1.6"/>
    <circle cx="158" cy="159" r="120" fill="none" stroke="#deb18b" strokeWidth="6"/>
    {contours.map((d,i)=><path key={i} d={d} fill="none" stroke="#c88b60" strokeOpacity=".45" strokeWidth={i%3===0?1.6:1}/>)}
    <path d="M32 159H284" stroke="#fffaf3" strokeWidth="18"/>
    {centers.map((x,i)=><circle className={s.particle} key={x} cx={x} cy="159" r={radius} fill={i===27?"var(--red)":"var(--blue)"} stroke="#fff" strokeWidth=".65" style={{animationDelay:i*22+"ms"}}/>)}
    <g fill="none" stroke="#986342" strokeWidth="1.5">
      <path d="M32 175v135m252-135v135" strokeDasharray="3 5" opacity=".65"/>
      <path d="M32 295v14m252-14v14M32 302h80m92 0h80"/>
    </g>
    <text className={s.measure} x="158" y="309" textAnchor="middle">{hair} µm</text>
    <path d="M211 73 251 33h70" stroke="#8a654a" fill="none" strokeWidth="1.6"/>
    <circle cx="211" cy="73" r="3.5" fill="#8a654a"/>
    <text className={s.label} x="330" y="39">Human hair</text>
    <text x="330" y="61" className={s.minor}>Cross section</text>
    <path className={s.leader} d="M280 159H349" stroke="var(--red)" strokeWidth="1.6" strokeDasharray="4 4"/>
    <circle cx="413" cy="159" r="63" stroke="#dfb4aa" strokeWidth="1.5" fill="#fff8f4"/>
    <circle cx="413" cy="159" r="44" fill="#c84b31" stroke="#a53d29" strokeWidth="1.5"/>
    <circle cx="401" cy="144" r="20" fill="#ffb195" opacity=".23"/>
    <text className={s.measure} x="413" y="255" textAnchor="middle">{fine} µm</text>
    <text className={s.minor} x="413" y="281" textAnchor="middle">Magnified particle</text>
  </svg>;
}

function Cities({burden}:{burden:boolean}) {
  const key = burden ? "burden" : "air";
  const layer = burden ? layers.pollutionPercentile : layers.pm25;
  return <div className={s.cities} data-measure={key}>
    {data.cities.map(city=><div key={city.id} className={s.city}>
      <b>{city.name}</b>
      <div className={s.big} key={key}>{city[key]} <span>{burden?"avg. percentile":<Unit/>}</span></div>
      <svg viewBox={city.viewBox} role="img" aria-label={city.name+", "+city.tracts+" census tracts. "+layer.label+" city average "+city[key]+(burden?" percentile":" µg/m³")}>
        {city.shapes.map((shape,i)=><path key={i} className={s.tract} d={shape.path} fillRule="evenodd"
          stroke="#fdfdfb" strokeWidth={city.id==="67000"?".52":".28"} vectorEffect="non-scaling-stroke"
          fill={layer.colors[shape[key]]}/>)}
      </svg>
      <span className={s.tractCount}>{city.tracts.toLocaleString("en-US")} tracts</span>
    </div>)}
    <div className={s.legend}>
      <div>{burden?"Pollution burden · Statewide percentile":<>PM2.5 (<Unit/>) · 2022–2024</>}</div>
      <div className={s.ramp}>
        {layer.colors.map((c,i)=><div key={i} style={{backgroundColor:c}}>{i>0&&<span>{layer.bins[i-1]}</span>}</div>)}
      </div>
    </div>
  </div>;
}
function Ranks({open}:{open:boolean}) {
  const colors=["var(--blue)","var(--red)"];
  return <svg viewBox="0 0 540 328" className={s.drawing} role="img" aria-label={open?
    "Of 58 counties, Tulare moves from first for PM2.5 to seventh for burden. Imperial moves from seventh to first.":
    "Tulare is first and Imperial is seventh for fine particles. Reveal the pollution burden ranks to compare."}>
    <text className={s.label} x="25" y="28">PM2.5</text>
    <text className={s.label} x="515" y="28" textAnchor="end">Pollution burden</text>
    {Array.from({length:7},(_,i)=><line key={i} x1="156" x2="380" y1={64+32*i} y2={64+32*i} stroke="#d7dcd9" strokeDasharray="3 4"/>)}
    {data.counties.map((c,i)=><g key={c.name} fill={colors[i]}>
      <text className={s.county} x="25" y={c.y[0]+6}>{c.name}</text>
      <text className={s.measure} x="143" textAnchor="end" y={c.y[0]+6}>#{c.ranks[0]}</text>
      <text className={s.minor} x="25" y={c.y[0]+33}>{c.air} µg/m³</text>
      <circle cx="158" cy={c.y[0]} r="7"/>
      {open ? <>
        <path className={s.slope} pathLength="1" d={`M158 ${c.y[0]}L380 ${c.y[1]}`} stroke={colors[i]} strokeWidth="4" fill="none"/>
        <circle cx="380" cy={c.y[1]} r="7"/>
        <text className={s.measure} x="395" y={c.y[1]+6}>#{c.ranks[1]}</text>
        <text className={s.county} textAnchor="end" x="515" y={c.y[1]+6}>{c.name}</text>
        <text className={s.minor} textAnchor="end" x="515" y={c.y[1]+33}>{c.burden} avg.</text>
      </>:<>
        <line x1="158" x2="256" y1={c.y[0]} y2={c.y[0]} stroke={colors[i]} strokeWidth="3" strokeDasharray="4 5"/>
        <text x="447" y={c.y[0]+10} textAnchor="middle" className={s.value} fill="#778291">?</text>
      </>}
    </g>)}
  </svg>;
}

const captions=[
  "The row shows 28 particles at their actual size relative to a hair. The inset enlarges one dot.",
  "Darker blue means more fine particles. The maps share a color scale. Each city is sized to fit.",
  "Darker green indicates a higher burden. Both city comparisons give more weight to tracts with more residents inside city limits, using the 2020 Census.",
  "Rank 1 is the highest of 58 counties. Burden values are average tract percentiles.",
];

function Graphic({index,open}:{index:number;open:boolean}) {
  const step=steps[index];
  return <div className={s.card} data-index={index}>
    <div className={s.figureTitle}><b>{step.figure}</b><span>{two(index)} / 04</span></div>
    <div className={s.frame} key={index===2?1:index}>
      {index===0?<SizeDiagram/>:index===3?<Ranks open={open}/>:<Cities burden={index===2}/>}
    </div>
    <div className={s.caption}>{captions[index]}</div>
  </div>;
}

function Copy({index,open,reveal,pick}:{index:number;open:boolean;reveal:()=>void;pick:(id:string)=>void}) {
  if(index===0)return <>
    <p>Smoke and exhaust leave tiny particles in the air. Some are solids, like soot. Others are liquid droplets. More form when gases react in the atmosphere.</p>
    <p><b>PM2.5 describes their size.</b> A particle can be up to <strong>{data.scale.fine}</strong> micrometers across. You could line up about <strong>{data.scale.centers.length}</strong> of those particles across a typical human hair.</p>
    <p>On the map, <strong><Unit/></strong> means micrograms per cubic meter. It tells you the mass of fine particles in that volume of air.</p>
    <Citation url="https://www.epa.gov/pm-pollution/particulate-matter-pm-basics">EPA particle guide</Citation>
  </>;
  if(index===1)return <>
    <p>In <strong>2022–2024</strong>, fine particle pollution averaged <strong>{sf.air} <Unit/></strong> in San Francisco and <strong>{la.air} <Unit/></strong> in the city of Los Angeles. These estimates exclude days flagged for wildfire smoke.</p>
    <p>Fine particles can reach deep into the lungs, aggravate asthma and raise the risk of heart attacks. Children and older adults can be especially sensitive.</p>
    <p>A flare-up can mean a missed school day or a trip to the emergency room. These estimates can’t tell us who got sick.</p>
    <Citation url="https://www.epa.gov/pm-pollution/health-and-environmental-effects-particulate-matter-pm">EPA health evidence</Citation>
    <div className={s.visit}><b>Explore local tracts</b>{data.cities.map(c=>
      <a key={c.id} className={s.link} href="#community" onClick={()=>pick(c.id)}>{c.name}<Arrow/></a>)}</div>
  </>;
  if(index===2)return <>
    <p><b>Look at the same cities in green.</b> This time the map also accounts for drinking water, nearby cleanup sites and other environmental conditions.</p>
    <p>California combines <strong>14</strong> indicators. It gives potential exposures twice the weight of environmental effects. A tract at the <strong>80th</strong> percentile has a higher burden than about <strong>80%</strong> of California tracts.</p>
    <p>The average tract percentile is <strong>{sf.burden}</strong> in San Francisco and <strong>{la.burden}</strong> in Los Angeles. These numbers don’t tell us what share of residents are sick.</p>
    <Citation url="https://oehha.ca.gov/calenviroscreen/scoring-model">California’s scoring method</Citation>
  </>;
  return <>
    <p>Now switch from cities to counties. Among California’s <strong>58</strong> counties, Tulare ranks first for fine particles. Imperial ranks seventh. Will they stay in that order when we include other types of pollution?</p>
    {!open ? <div className={s.choices}>
      <button type="button" onClick={reveal}>Reveal the rankings <Arrow/></button>
      <a className={s.link} href="#learn">Make a prediction first</a>
    </div>:<div className={s.reveal} role="status">
      <p><b>They trade places.</b> Imperial ranks first for pollution burden and Tulare ranks seventh. Each county average gives more weight to tracts with more residents.</p>
      <table><caption>Average tract percentiles</caption>
        <thead><tr><th>Indicator</th><th>Tulare</th><th>Imperial</th></tr></thead>
        <tbody>{(["water","diesel","burden"] as const).map((field,i)=><tr key={field}>
          <th scope="row">{["Drinking water contaminants","Diesel particles","Pollution burden"][i]}</th>
          <td>{tulare[field]}</td><td>{imperial[field]}</td>
        </tr>)}</tbody>
      </table>
      <p>Imperial scores higher on both examples. Those two indicators alone can’t explain the full reversal.</p>
      <a className={s.link} href={source}>CalEnviroScreen 5.0 data <Arrow external/></a>
    </div>}
  </>;
}

export default function PollutionStory({pick,open,reveal}:{pick:(id:string)=>void;open:boolean;reveal:()=>void}) {
  const [current,setCurrent]=useState(0);

  const container=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=container.current!;
    const chapters=Array.from(node.querySelectorAll<HTMLElement>("article"));
    let frame=0;
    function measure(){
      frame=0;
      const anchor=window.innerHeight*.48;
      const boxes=chapters.map(el=>el.getBoundingClientRect());
      const index=boxes.findIndex(rect=>rect.bottom>anchor);
      setCurrent(index===-1?steps.length-1:index);
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(measure);}
    const observer=new ResizeObserver(schedule);
    observer.observe(node);
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);

    schedule();
    return ()=>{
      observer.disconnect();
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);

      cancelAnimationFrame(frame);
    };
  },[]);
  return <section id="visual-guide" className={s.story} aria-label="Pollution visual guide">
    <header className={s.heading}>
      <div><div className={s.eyebrow}>Visual guide · 4 chapters</div>
        <h2>Beyond the county average</h2></div>
      <a href="#learn" className={s.link}>Skip to experiments <Arrow/></a>
    </header>
    <div className={s.layout} ref={container}>
      <div className={s.rail}>
        {steps.map((step,i)=><article key={step.id} id={step.id} data-active={current===i}>
          <div className={s.eyebrow}><span>{two(i)}</span>{step.topic}</div>
          <h3>{step.title}</h3>
          <div className={s.inline}><Graphic index={i} open={open}/></div>
          <Copy index={i} open={open} reveal={reveal} pick={pick}/>
        </article>)}
      </div>
      <div className={s.sticky}>
        <nav aria-label="Visual guide chapters">{steps.map((step,i)=>
          <a key={step.id} aria-current={i===current?"step":undefined} href={"#"+step.id}>{step.tab}</a>)}</nav>
        <Graphic index={current} open={open}/>
      </div>
    </div>
  </section>;
}
