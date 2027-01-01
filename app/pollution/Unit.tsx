import s from "./atlas.module.css";
import { layers, type Metric } from "./atlasData";

// Keep ³ in copied text. Give the small superscript its own optical size.
export function Unit({ metric = "pm25" }: { metric?: Metric }) {
  if (metric !== "pm25") return <>{layers[metric].unit}</>;
  return <span className={s.unit} aria-label="micrograms per cubic meter">µg/m<span className={s.cube}>³</span></span>;
}
