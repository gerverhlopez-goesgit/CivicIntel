import s from "./atlas.module.css";

export function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      className={s.arrow}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {up ? (
        <path d="M14 3h7v7m0-7L10 14M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" />
      ) : (
        <path d="M3 12h17m-7-7 7 7-7 7" />
      )}
    </svg>
  );
}

export function Mark({ coastal = false }: { coastal?: boolean }) {
  return (
    <svg
      className={s.mark}
      viewBox="0 0 104 104"
      width="35"
      height="35"
      aria-hidden="true"
      data-mark={coastal ? "daybreak" : "civic-grid"}
    >
      {coastal ? (
        <g fill="currentColor">
          <path d="M22 43A30 30 0 0 1 82 43Z" />
          <path d="M2 59C36 26 55 72 102 46Q102 53 100 60C56 86 36 42 6 71Q3 65 2 59Z" />
          <path d="M9 77C34 51 58 91 97 68Q93 77 85 84C56 94 37 65 16 85Q12 81 9 77Z M22 89C36 76 51 93 76 90Q50 106 22 89Z" />
        </g>
      ) : (
        <>
          <path
            fill="#1E3A8A"
            d="M3 33A30 30 0 0 1 33 3V33Z M38 3H66V33H38Z M3 38H33V66H3Z M3 71H33V101A30 30 0 0 1 3 71Z"
          />
          <path
            fill="#1B4332"
            d="M38 71H66V101H38Z M71 71H101A30 30 0 0 1 71 101Z M39 66A27 27 0 0 1 66 39V66Z"
          />
          <circle cx="86" cy="18" r="15" fill="#C84B31" />
        </>
      )}
    </svg>
  );
}

export function Crosshair() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 1v6m0 10v6M1 12h6m10 0h6" />
    </svg>
  );
}

export function Chevron() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

// Illustrations use drafting lines, not simulated observations.
export function City() {
  const buildings = [
    [109, 99, 13, 38],
    [76, 103, 12, 20],
    [140, 107, 13, 68],
    [112, 118, 15, 36],
    [168, 129, 12, 38],
    [80, 136, 17, 24],
    [132, 146, 19, 56],
    [177, 158, 13, 22],
    [102, 170, 13, 20],
    [52, 150, 10, 15],
  ];
  return (
    <svg className={s.drawing} viewBox="0 0 224 205" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth=".85">
        <g opacity=".24">
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d={`M${9 + i * 12} ${141 - i * 6}l113 57M${9 + i * 12} ${141 + i * 6}l113-57`}
            />
          ))}
        </g>
        {buildings.map(([x, y, w, h], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path
              d={`M${-w} 0v${-h}l${w} ${-w / 2} ${w} ${w / 2}v${h}l${-w} ${w / 2}z`}
              fill="white"
            />
            <path
              d={`M0 ${w / 2}V${w / 2 - h}l${w} ${-w / 2}v${h}z`}
              fill="currentColor"
              fillOpacity=".11"
            />
            <path d={`M${-w} ${-h}l${w} ${w / 2}`} />
            {Array.from({ length: Math.floor(h / 5) - 1 }, (_, j) => (
              <path
                key={j}
                opacity=".56"
                d={`M${-w + 2} ${-h + j * 5 + 6}l${w - 4} ${(w - 4) * 0.5}m4 0 ${w - 4} ${-(w - 4) * 0.5}`}
              />
            ))}
          </g>
        ))}
        <path d="M94 61h10m-5-5v10m81 8h10m-5-5v10M32 113h10m-5-5v10" />
      </g>
    </svg>
  );
}

export function Contours() {
  return (
    <svg className={s.drawing} viewBox="0 0 224 205" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth=".9" strokeLinejoin="round">
        {Array.from({ length: 14 }, (_, i) => {
          const scale = (100 - i * 6) / 100;
          return (
            <path
              key={i}
              transform={`translate(119 109) scale(${scale}) rotate(${i * 2})`}
              vectorEffect="non-scaling-stroke"
              opacity={i % 4 === 0 ? ".94" : ".58"}
              fill="currentColor"
              fillOpacity={i % 6 === 0 ? ".05" : "0"}
              d="M-88 38C-105 13-66 5-62-23S-56-85-17-78C8-72 21-100 49-76C78-51 51-37 77-14C115 20 73 34 55 32C34 30 37 71 5 79C-45 91-28 52-60 54C-73 55-80 47-88 38Z"
            />
          );
        })}
        <path d="M42 41h12m-6-6v12m116 108h14m-7-7v14M84 110h16m57 0h-16m-22-38v16m0 44v16" />
        <path d="M43 110h146M119 27v155" strokeDasharray="2 5" opacity=".75" />
        <circle cx="119" cy="110" r="3" fill="currentColor" />
      </g>
    </svg>
  );
}
