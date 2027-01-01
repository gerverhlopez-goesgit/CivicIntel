import { useId, useState } from "react";
import s from "./surveys.module.css";

export default function Tide({ answer }: { answer: number }) {
  const [level, setLevel] = useState(32);
  const id = useId();
  // Both marks intersect the same profile y = 276 − 0.36x.
  const x = 124 + level * 2.48;
  const y = 276 - x * 0.36;
  const sand = "M0 276L450 114l22-15 22-6 36 3 30-6V302H0Z";
  return (
    <div className={s.experiment}>
      <div className={s.figureTitle}>
        <span>Beach cross-section</span>
        <span>Illustration</span>
      </div>
      <svg
        viewBox="0 0 560 302"
        role="img"
        aria-label="Beach profile with ocean on the left and land on the right. The waterline moves along the slope. The square marks the fixed survey elevation."
      >
        <defs>
          <pattern id={id + "grid"} width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#dfe5e8" strokeWidth="1.2" />
          </pattern>
          <pattern id={id + "sand"} width="9" height="9" patternUnits="userSpaceOnUse">
            <path d="M0 9L9 0" stroke="#bdab8b" strokeWidth=".85" />
          </pattern>
        </defs>
        <rect width="560" height="302" fill="#fbfcfc" />
        <rect width="560" height="302" fill={"url(#" + id + "grid)"} />
        <path d={sand} fill="#f2e9d8" />
        <path d={sand} fill={"url(#" + id + "sand)"} opacity=".42" />
        <path d={`M0 ${y} H${x} L0 276Z`} fill="#bfdde4" />
        <path d={`M0 ${y} H${x}`} stroke="#39768b" strokeWidth="2.25" />
        <path d={`M18 ${y + 12}h36m9 0h9m-46 10h15`} stroke="#699eae" strokeWidth="1.5" />
        <path
          d="M0 276L450 114l22-15 22-6 36 3 30-6"
          fill="none"
          stroke="#77664b"
          strokeWidth="2.25"
        />
        <path
          d="M0 123H560"
          stroke="#1e3a8a"
          strokeDasharray="7 5"
          strokeWidth={answer === 1 ? 2.8 : 1.7}
        />
        <path d="M425 123V57H399" stroke="#1e3a8a" strokeWidth="1.5" fill="none" />
        <text x="390" y="63" textAnchor="end" fill="#1e3a8a" fontWeight="610" fontSize="20">
          Fixed survey height
        </text>
        <circle
          className={s.ring}
          cx="425"
          cy="123"
          r="16"
          fill="none"
          stroke="#1e3a8a"
          strokeWidth="2"
          opacity={answer === 1 ? 1 : 0}
        />
        <rect
          x="418"
          y="116"
          width="14"
          height="14"
          fill="#1e3a8a"
          stroke="white"
          strokeWidth="2"
        />
        <g transform={`translate(${x},${y})`}>
          <path d="M0 0V30H15" stroke="#974128" strokeWidth="1.5" fill="none" />
          <circle
            className={s.ring}
            r="16"
            fill="none"
            stroke="#c84b31"
            strokeWidth="2"
            opacity={answer === 0 ? 1 : 0}
          />
          <circle r="8.5" fill="#c84b31" stroke="white" strokeWidth="2.5" />
          <text x="22" y="37" fontSize="20" fontWeight="640" fill="#903820">
            Waterline
          </text>
        </g>
        <g className={s.svgLabel}>
          <text x="22" y="102" fill="#386776">
            Ocean
          </text>
          <text x="535" y="275" textAnchor="end" fill="#725d3d">
            Sand
          </text>
        </g>
      </svg>
      <div className={s.slider}>
        <input
          aria-label="Move the tide"
          type="range"
          min="0"
          max="100"
          value={level}
          aria-valuetext={level + " percent of the illustrated tidal range"}
          onChange={(e) => setLevel(Number(e.target.value))}
        />
        <div>
          <span>Low tide</span>
          <span>High tide</span>
        </div>
      </div>
    </div>
  );
}
