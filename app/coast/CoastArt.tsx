import paths from "./oceanMap.json";
import s from "./ocean.module.css";

// Local equirectangular view at 37.75° N. 50 viewBox units ≈ 1 km.
// The offshore curves are offsets from the coast, not depth observations.
export default function CoastArt({ active }: { active: number | null }) {
  return (
    <svg
      className={s.map}
      viewBox="0 0 560 388"
      width="560"
      height="388"
      role="img"
      aria-label="Western San Francisco with the Pacific on the left. The north marker points west toward the ocean near Golden Gate Park. The south marker points east toward land near Sloat Boulevard."
    >
      <defs>
        <linearGradient id="pacific" x2="100%" y2="20%">
          <stop stopColor="#bfdae6" />
          <stop offset="1" stopColor="#e1f1f3" />
        </linearGradient>
        <pattern
          id="grove"
          patternUnits="userSpaceOnUse"
          width="5"
          height="5"
          patternTransform="rotate(30)"
        >
          <rect width="5" height="5" fill="#cee4ce" />
          <path d="M0 0v5" stroke="#bdd9bf" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="560" height="388" fill="#eeeae0" />
      <path d={paths.parks} fill="url(#grove)" />
      <path d={paths.roads} stroke="#fff" strokeWidth="1.55" fill="none" />
      <path d={paths.main} stroke="#d8d2c4" strokeWidth="4" fill="none" />
      <path d={paths.main} stroke="#fff" strokeWidth="2.9" fill="none" />
      <path d={paths.lakes} fill="#a9d2e2" />
      <path d={paths.ocean} fill="url(#pacific)" />
      <path d={paths.lines} stroke="#91bbcf" opacity=".56" strokeWidth=".9" fill="none" />
      <path d={paths.coast} stroke="#fff" strokeWidth="4.5" fill="none" />
      <path d={paths.coast} stroke="#769991" strokeWidth="1.15" fill="none" />
      <g className={s.places} textAnchor="middle">
        <text x="381" y="115" fill="#285036" stroke="#daedd9" transform="rotate(-3 381 115)">
          Golden Gate Park
        </text>
        <text x="400" y="225" letterSpacing="2">
          SUNSET
        </text>
        <text x="414" y="353">
          Lake Merced
        </text>
        <text x="395" y="298" transform="rotate(-3 395 298)">
          Sloat Blvd
        </text>
        <text x="351" y="48">
          Lands End
        </text>
        <text x="133" y="212" fill="#416a7e" stroke="none" fontStyle="italic" letterSpacing="1">
          Pacific Ocean
        </text>
      </g>
      <g fill="var(--ink)" fontFamily="var(--mono)" fontSize="14" textAnchor="middle">
        <text x="32" y="29">
          N
        </text>
        <path d="M32 34L24 57L32 52L40 57Z" />
        <path d="M32 36V52L39 56Z" fill="white" />
        <path d="M23 355v6h50v-6" fill="none" stroke="currentColor" strokeWidth="2" />
        <text x="48" y="349">
          1 km
        </text>
      </g>
      {[
        [244, 99, -1],
        [265, 317, 1],
      ].map(([x, y, dir], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y})`}
          className={s.pin}
          color={i === 0 ? "var(--cobalt)" : "var(--poppy)"}
          data-muted={active !== null && active !== i}
        >
          <path
            d={`M${i === 0 ? -52 : -72} 0H0`}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeDasharray="3 3"
          />
          <circle r={active === i ? 24 : 17} fill="currentColor" opacity=".16" />
          <g transform={`scale(${dir} 1)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M0 0H37M28-9L37 0L28 9" stroke="white" strokeWidth="8" />
            <path d="M0 0H37M28-9L37 0L28 9" stroke="currentColor" strokeWidth="4" />
          </g>
          <circle r="8" fill="currentColor" stroke="white" strokeWidth="3" />
        </g>
      ))}
    </svg>
  );
}
