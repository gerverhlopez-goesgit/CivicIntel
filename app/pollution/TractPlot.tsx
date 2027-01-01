import { useEffect, useMemo, useRef, useState } from "react";
import { format, type County, type Metric, type Slot } from "./atlasData";
import { Unit } from "./Unit";
import s from "./tractPlot.module.css";

type Tract = [geoid:string, people:number, pm25:number, percentile:number];
type Groups = Record<string,Tract[]>;
type Dot = { x:number; y:number; r:number; tract:Tract };
const slots: Slot[] = ["A","B"];
const number = (n:number) => n.toLocaleString("en-US");
const label = (t:Tract) => (Number(t[0].slice(-6))/100).toFixed(2).replace(/\.00$/,"");
const height = 92;
const inset = 14;

// Horizontal positions never move. Each nearby circle excludes an interval on
// the y axis. Find the first free spot above and below the center, then use
// the closer one. The same population-to-area factor applies in both strips.
function pack(points:Dot[], factor:number, gap:number) {
  const placed: Dot[] = [];
  let first = 0, extent = 0;
  const biggest=Math.max(...points.map(p=>p.r))*factor;
  const blocks: [number,number][] = [];
  for(const point of points) {
    const r=point.r*factor;
    if(r+gap>height/2) return null;
    while(first<placed.length && point.x-placed[first].x>2*biggest+gap) first++;
    blocks.length=0;
    for(let j=first;j<placed.length;j++) {
      const p=placed[j], width=point.x-p.x, distance=p.r+r+gap;
      if(width>=distance)continue;
      const dy=Math.sqrt(distance*distance-width*width);
      blocks.push([p.y-dy,p.y+dy]);
    }
    blocks.sort((a,b)=>a[0]-b[0]);
    let up=0,down=0;
    for(const [a,b] of blocks) {
      if(a>up)break;
      up=Math.max(up,b);
    }
    for(let j=blocks.length-1;j>=0;j--) {
      const [a,b]=blocks[j];
      if(a<=down && down<b)down=a;
    }
    const y=(up < -down || (up===-down && placed.length%2)) ? up : down;
    extent=Math.max(extent,Math.abs(y)+r);
    if(extent>height/2-1)return null;
    placed.push({...point,r,y});
  }
  return placed;
}

function layout(groups: Groups, names:string[], metric:Metric, width:number) {
  const dim=metric==="pm25"?2:3;
  const rows=names.map(n=>groups[n]);
  const all=rows.flat();
  const values=all.map(t=>t[dim]);
  const min=dim===2?Math.max(0,Math.floor(Math.min(...values))):0;
  const max=dim===2?Math.max(min+1,Math.ceil(Math.max(...values))):100;
  const x=(v:number)=>inset+(v-min)/(max-min)*(width-inset*2);
  const inputs=rows.map(list=>list.map(tract=>({tract,x:x(tract[dim]),y:0,r:Math.sqrt(tract[1]/4000)}))
    .sort((a,b)=>a.x-b.x || b.r-a.r));
  let factor=Math.min(6.4,12/Math.max(...inputs.flat().map(d=>d.r)));
  // Dense counties need smaller dots. Keep every inhabited tract, including
  // tracts sharing a value, and rescale both rows together.
  for(let i=0;i<60;i++,factor*=.92) {
    const a=pack(inputs[0],factor,factor*.24);
    if(!a)continue;
    const b=pack(inputs[1],factor,factor*.24);
    if(!b)continue;
    return {rows:[a,b],x,dim,min,max,ticks:Array.from({length:5},(_,i)=>min+i*(max-min)/4)};
  }
  return null;
}

type Chart = NonNullable<ReturnType<typeof layout>>;
function Strip({chart,county,metric,slot,width}: {chart: Chart;county:County;metric:Metric;slot:Slot;width:number}) {
  const points=chart.rows[slot==="A"?0:1];
  const [active,setActive]=useState<number|null>(null);
  const current=active===null ? undefined : points[active];
  const dim=metric==="pm25"?2:3;
  const average=points.reduce((a,p)=>a+p.tract[dim]*p.tract[1],0)/points.reduce((a,p)=>a+p.tract[1],0);
  const mean=chart.x(average);
  const marks=useMemo(()=>points.map(d=>
    <circle key={d.tract[0]} cx={d.x} cy={46+d.y} r={d.r}/>),[points]);
  const description=(d:Dot)=>"Tract "+label(d.tract)+", "+number(d.tract[1])+" people, "+
    format(d.tract[dim],metric)+(dim===2?" µg/m³":" burden percentile");
  function inspect(event:React.PointerEvent<SVGSVGElement>) {
    const rect=event.currentTarget.getBoundingClientRect();
    const x=(event.clientX-rect.left)*width/rect.width;
    const y=(event.clientY-rect.top)*height/rect.height-height/2;
    let nearest=Infinity,index=0;
    points.forEach((d,i)=>{
      const cost=Math.hypot(d.x-x,d.y-y)-d.r;
      if(cost<nearest){index=i; nearest=cost;}
    });
    setActive(index);
  }
  return <div className={s.strip} data-slot={slot}>
    <div className={s.row}>
      <b>{county.name}</b>
      <span>{number(points.length)} {points.length===1?"tract":"tracts"}</span>
      <strong>Avg {format(average,metric)}</strong>
    </div>
    <svg viewBox={`0 0 ${width} ${height}`} role="slider" tabIndex={0}
      aria-label={county.name+" census tracts, ordered by "+(dim===2?"PM2.5":"pollution burden")+". Use arrow keys to inspect."}
      aria-valuemin={1} aria-valuemax={points.length} aria-valuenow={(active??0)+1}
      aria-valuetext={description(current??points[0])}
      onPointerMove={e=>{if(e.pointerType==="mouse")inspect(e);}} onPointerDown={inspect}
      onPointerLeave={e=>{if(e.pointerType==="mouse")setActive(null);}}
      onFocus={()=>setActive(i=>i??0)} onBlur={()=>setActive(null)}
      onKeyDown={e=>{
        const move=e.key==="ArrowRight"||e.key==="ArrowUp"?1:e.key==="ArrowLeft"||e.key==="ArrowDown"?-1:0;
        const jump=e.key==="Home"?0:e.key==="End"?points.length-1:null;
        if(!move && jump===null)return;
        e.preventDefault();
        setActive(i=>jump??Math.min(points.length-1,Math.max(0,(i??0)+move)));
      }}>
      {chart.ticks.map(t=><path key={t} d={`M${chart.x(t)} 1v90`} stroke="#e5e7eb"/>)}
      <path d={`M${inset} 46H${width-inset}`} stroke="#ececec"/>
      <g fill="currentColor" fillOpacity=".77">
        {marks}
      </g>
      <path d={`M${mean} 1v90`} stroke="white" strokeWidth="2.7" strokeOpacity=".55"/>
      <path d={`M${mean} 1v90`} stroke="#111827" strokeWidth="1.5" strokeDasharray="4 3"/>
      {current&&<circle cx={current.x} cy={46+current.y} r={Math.max(3,current.r)} fill="currentColor" stroke="white" strokeWidth="1.4"/>}
    </svg>
    {current&&<div className={s.tip}>Tract {label(current.tract)} · {number(current.tract[1])} people · {format(current.tract[dim],metric)} {dim===2?<Unit/>:"burden percentile"}</div>}
  </div>;
}

function ChartBody({pair,metric,groups}: {pair:Record<Slot,County>;metric:Metric;groups:Groups}) {
  const box=useRef<HTMLDivElement>(null);
  const [width,resize]=useState(440);
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>{
      if(entry.contentRect.width)resize(Math.round(entry.contentRect.width));
    });
    observer.observe(box.current!);
    return ()=>observer.disconnect();
  },[]);
  const a=pair.A.name,b=pair.B.name;
  const chart=useMemo(()=>layout(groups,[a,b],metric,width),[a,b,metric,width,groups]);
  if(!chart)return <p>Unable to display these tracts.</p>;
  const dim=metric==="pm25"?2:3;
  const range=(i:number)=>{
    const list=chart.rows[i];
    return list.length===1 ? format(list[0].tract[dim],metric) : format(list[0].tract[dim],metric)+"–"+format(list[list.length-1].tract[dim],metric);
  };
  return <div ref={box}>
    <div className={s.key}><span>Each dot is a tract. Larger dots mean more residents.</span>
      <span>County average</span></div>
    {slots.map(slot=><Strip key={slot+pair[slot].name+metric} slot={slot} county={pair[slot]} width={width} metric={metric} chart={chart}/>)}
    <div className={s.axis} style={{marginInline:inset}}>
      {chart.ticks.map((t,i)=><span key={t} style={{left:i*25+"%"}}>{t}</span>)}
    </div>
    <div className={s.measure}>{dim===2?<>PM2.5 (<Unit/>)</>:"Pollution burden · Statewide percentile"}</div>
    <p className={s.note}>More spread means bigger differences between tracts. Hover or tap a dot to see how many people live there.</p>
    <span className={s.accessible}>{dim===2?"PM2.5 in µg/m³":"Burden percentiles"} by tract. {a} {range(0)}. {b} {range(1)}.</span>
  </div>;
}

export default function TractPlot({pair,metric,children}: {pair:Record<Slot,County>;metric:Metric;children:React.ReactNode}) {
  const [groups,setGroups]=useState<Groups>();
  const [error,failed]=useState(false);
  const [attempt,retry]=useState(0);
  const [overview,setOverview]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/atlas-tracts-v1.json",{signal:controller.signal}).then(async response=>{
      if(!response.ok)throw Error();
      const data:Groups=await response.json();
      if(Object.keys(data).length!==58 || Object.values(data).some(list=>!list.length))throw Error();
      if(!controller.signal.aborted)setGroups(data);
    }).catch(()=>{if(!controller.signal.aborted)failed(true);});
    return ()=>controller.abort();
  },[attempt]);
  return <section className={s.panel} aria-label="Hidden inequality">
    <div className={s.top}>
      <h3>{overview?"County comparison":"Hidden inequality"}</h3>
      <button type="button" onClick={()=>setOverview(!overview)}>{overview?"Show tracts":"All 58 counties"}</button>
    </div>
    {overview ? children : groups ? <ChartBody groups={groups} pair={pair} metric={metric}/> :
      error ? <button type="button" onClick={()=>{failed(false);retry(attempt+1);}}>Tracts unavailable. Retry</button> : <p>Loading census tracts…</p>}
  </section>;
}
