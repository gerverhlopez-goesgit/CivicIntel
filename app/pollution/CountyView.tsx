import { useEffect, useRef, useState } from "react";
import geo from "../coast/california-map.json";
import { color, format, layers, type County, type Metric, type Slot } from "./atlasData";
import { Unit } from "./Unit";
import s from "./atlas.module.css";

const shapes = new Map(geo.counties.map(c => [c.name, c]));
const levels = [1, 1.65, 2.6, 4.25];
const slots = ["A", "B"] as const;
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(x, max));

type Props = {
  rows: County[];
  metric: Metric;
  pair: Record<Slot, County>;
  target: Slot;
  select: (name: string) => void;
};

export function CountyView({ rows, metric, pair, target, select }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [[w, h], setSize] = useState([580, 448]);
  const [level, setLevel] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize([width, height]);
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const layer = layers[metric];
  const scale = Math.min(h / 388, w / 375) * levels[level];
  const [cx, cy] = level ? shapes.get(pair[target].name)!.p : [280, 198];
  const x0 = cx - w / scale / 2;
  const y0 = cy - h / scale / 2;
  const point = (c: County) => {
    const [x, y] = shapes.get(c.name)!.p;
    return { x: (x - x0) * scale, y: (y - y0) * scale };
  };
  const a = point(pair.A);
  const b = point(pair.B);
  const hovered = rows.find(c => c.name === hover);
  const pins = slots.map(slot => {
    const { x, y } = slot === "A" ? a : b;
    const right = slot === "A" ? a.x > b.x : b.x >= a.x;
    const width = Math.min(164, pair[slot].name.length * (w < 365 ? 6.2 : 7.5) + 48);
    const left = right ? w - width - (w < 365 ? 5 : 14) : (w < 365 ? 5 : 14);
    // Keep the label clear of both markers and the zoom controls on narrow maps.
    const edge = right ? left : left + width;
    const hit = (p: {x: number; y: number}, center: number) =>
      (right ? p.x > edge - 14 : p.x < edge + 14) && Math.abs(center - p.y) < 31;
    const dir = slot === "A" ? -1 : 1;
    const base = Math.abs(a.y - b.y) < 55 ? dir * 38 : 0;
    const options = [base, dir*42, -dir*42, dir*82, -dir*82, 124, -124];
    const top = options.map(d => clamp(y + d, right ? 143 : 30, h - 30))
      .find(c => !hit(a,c) && !hit(b,c)) ?? h / 2;
    return { x, y, left, top, width, right, slot };
  });
  return (
    <div className={s.geography}>
      <div className={s.stage} ref={ref} onPointerLeave={() => setHover(null)}>
        <svg className={s.surface} role="img"
          aria-label={layer.label + " by county. Choose a county to change " + target + ". You can also search by name."}
          viewBox={[x0, y0, w / scale, h / scale].join(" ")}>
          <g pointerEvents="none">
            <path d={geo.mx} fill="#f5f4ed" />
            <path d={geo.land} fill="#f5f4ed" />
            <path d={geo.graticule} stroke="#c0d5df" strokeWidth=".55" opacity=".62" fill="none" />
            {geo.borders.map((d,i) => <path key={i} d={d} stroke="#bfc7c6" strokeWidth=".8" fill="none" strokeDasharray="3 2" />)}
            {!level && <g className={s.mapText} textAnchor="middle">
              <text x="216" y="24">OREGON</text>
              <text x="363" y="90">NEVADA</text>
              <text x="184" y="307" className={s.ocean}>Pacific Ocean</text>
            </g>}
          </g>
          <g onPointerLeave={() => setHover(null)}>
            {rows.map(c => (
              <path key={c.name} data-county={c.name} className={s.region} d={shapes.get(c.name)!.d}
                fill={color(c[metric], metric)} stroke="white" strokeWidth="1" vectorEffect="non-scaling-stroke"
                onPointerEnter={e => { if (e.pointerType === "mouse") setHover(c.name); }}
                onClick={() => { select(c.name); setHover(null); }} />
            ))}
          </g>
          <g fill="none" pointerEvents="none">
            <path d={geo.outline} stroke="#536985" strokeWidth=".85" vectorEffect="non-scaling-stroke" />
            {slots.map(slot => <path key={slot} d={shapes.get(pair[slot].name)!.d}
              stroke={slot === "A" ? "var(--blue)" : "var(--red)"} strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
            {hovered && <path d={shapes.get(hovered.name)!.d} stroke="#182436" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />}
          </g>
        </svg>
        <svg aria-hidden="true" className={s.overlay} viewBox={`0 0 ${w} ${h}`}>
          {pins.map(({ slot, x, y, left, top, width, right }) => (
            <g key={slot} style={{ color: slot === "A" ? "var(--blue)" : "var(--red)" }}>
              {!level && <path d={`M${x} ${y} L${right ? left - 12 : left + width + 12} ${top} H${right ? left : left + width}`}
                fill="none" stroke="currentColor" strokeWidth="1.35" />}
              <circle cx={x} cy={y} r={level ? 7 : 5.5} fill="currentColor" stroke="white" strokeWidth="2.5" />
            </g>
          ))}
        </svg>
        {!level && pins.map(({ slot, left, top, width }) => (
          <span key={slot} className={s.pin} style={{ left, top, width }} aria-hidden="true">
            <i className={s[slot]}>{slot}</i>{pair[slot].name}
          </span>
        ))}
        <div className={s.zoom} onPointerEnter={() => setHover(null)}>
          {["Zoom in", "Zoom out", "Show California"].map((name, i) => (
            <button key={name} aria-label={name} title={name} type="button"
              disabled={i === 0 ? level === levels.length - 1 : !level}
              onClick={() => setLevel(i === 2 ? 0 : level + (i ? -1 : 1))}>
              <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d={["M3 10H17M10 3V17","M3 10H17","M3 8V3H8M12 3H17V8M17 12V17H12M8 17H3V12"][i]} />
              </svg>
            </button>
          ))}
        </div>
        {hovered && <div className={s.tip} style={{
          left: clamp(point(hovered).x - 90, 6, w - 186),
          top: clamp(point(hovered).y + (point(hovered).y < 85 ? 17 : -77), 6, h - 66),
        }}>
          {hovered.name} County
          <span>{format(hovered[metric],metric)} <Unit metric={metric} /></span>
        </div>}
      </div>
      <div className={s.mapFoot}>
        <div className={s.legend}>
          <span>{metric === "pm25" ? <>PM2.5 (<Unit />)</> : "Pollution burden (mean percentile)"}</span>
          <div className={s.ramp}>
            {layer.colors.map((bg,i) => <i key={i} style={{background:bg}}>{i > 0 && <span>{layer.bins[i-1]}</span>}</i>)}
          </div>
        </div>
      </div>
    </div>
  );
}
