import { useState } from "react";
import s from "./surveys.module.css";

export default function Tide() {
  const [level, setLevel] = useState(25);
  // Along y = 304 - x/3, the moving water and fixed reference each meet the sand exactly once.
  const x = 136 + level * 2.7;
  const y = 304 - x / 3;
  return (
    <div className={s.experiment}>
      <svg
        viewBox="0 0 560 318"
        role="img"
        aria-label="Side view of a beach. The water moves across a fixed slope as the tide changes. The dashed line marks a constant survey elevation."
      >
        <rect width="560" height="318" fill="#e3f1f4" />
        <circle cx="88" cy="71" r="33" fill="#efb846" />
        <path
          fill="#fffdf5"
          d="M0 90h23q5-11 18-8q9-17 29-2q11-3 17 5h27l12 5H0M183 48h25q11-17 27-5q13-4 20 3l23 2Z"
        />
        <path
          fill="none"
          stroke="#273e48"
          strokeWidth="2.2"
          strokeLinecap="round"
          d="M143 55q9-2 13 5q4-8 13-7m-45-16q6-1 9 4q3-7 10-6"
        />
        <path
          fill="#b7d2d6"
          d="M0 150v-18l17-6 30 4 42-17 16-1 32 9 25-5 47 17 57-12 48 14 53-5 70 22Z"
        />
        <path fill="#e3f1f4" d="M0 149h455L0 304Z" />
        <path fill="#f3daab" d="M0 304L450 154l21-37 24-6 23 7 21-14h21v214H0Z" />
        <path fill="#d7ad77" d="M0 316L450 166l39-32 17 5 46-17h8v196H0Z" />
        <path fill="#c39a67" d="M114 318l332-111 18 4 96-35v142Z" />
        <path
          fill="none"
          stroke="#f4d9a4"
          strokeWidth="3"
          d="M218 311l98-33 21 3 64-22 16 2 143-46M393 290l30-10 33 1 104-36"
        />
        <path fill="#446c50" d="M445 155l23-43 25-5 25 7 19-13 23 1v12l-16-2-28 12-21-7-23 3Z" />
        <path fill="#59432e" d="M505 115l-4-38-22-18 23 12 8-18-3 26 14-10-11 17 2 29Z" />
        <path
          fill="#1b4332"
          d="M455 62l11-14 20-3 4-10 16-3 13 5 8 10 17 3 10 12-7 5-26-1-18-6-24 8Z"
        />
        <path fill="#497657" d="M459 56l8-10 19-3 7-11 15-4 13 8 6 9 18 5 5 6-29-4-17-4-28 9Z" />
        <path fill="#246582" d={`M0 ${y} H${x} L0 304Z`} />
        <path stroke="#fff" strokeWidth="3" d={`M0 ${y} H${x}`} />
        <path stroke="#9cd2e0" strokeWidth="2" d={`M15 ${y + 10}h48m12 3h9M37 ${y + 24}h21`} />
        <path stroke="#172c46" strokeWidth="2.4" strokeDasharray="7 5" d="M0 159H435" />
        <path stroke="#172c46" strokeWidth="2" fill="none" d="M435 159V87H400" />
        <circle cx="435" cy="159" r="7" fill="#f5b749" stroke="#172c46" strokeWidth="2" />
        <g fontSize="17" fontWeight="650" fill="#172c46">
          <text x="395" y="92" textAnchor="end">
            Fixed survey height
          </text>
          <text x="545" y="300" textAnchor="end">
            Sand
          </text>
        </g>
        <g transform={`translate(${x},${y})`}>
          <circle r="7" fill="#c84b31" stroke="white" strokeWidth="2" />
          <path d="M0 7V22" stroke="#111827" strokeWidth="1.6" />
          <rect x="-53" y="22" width="106" height="29" rx="4" fill="#fff" />
          <text textAnchor="middle" y="42" fontSize="17" fontWeight="650" fill="#111827">
            Waterline
          </text>
        </g>
      </svg>
      <div className={s.slider}>
        <label htmlFor="tide">Move the tide</label>
        <input
          id="tide"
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
