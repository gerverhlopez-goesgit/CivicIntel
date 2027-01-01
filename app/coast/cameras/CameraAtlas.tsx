"use client";

import { useEffect, useState } from "react";
import CoastHeader from "../CoastHeader";
import { Arrow } from "../Graphics";
import { sources } from "../coastData";
import insets from "./insets.json";
import relief from "../shoreline/media/relief.webp";
import sites from "./locations.json";
import outline from "./outline.json";
import a from "../atlas.module.css";
import s from "./cameras.module.css";

type Site = (typeof sites)[number];
const commission = "https://www.coastal.ca.gov/publiced/fun/webcams.html";
const rewind = "https://support.surfline.com/hc/en-us/articles/360051796171-How-do-I-use-Rewind";
const licensing =
  "https://support.surfline.com/hc/en-us/articles/13883563949979-Can-we-embed-a-forecast-or-a-cam-to-our-website";
const checkDate = "2026-12-31";
const first = sites.find((site) => site.id === "ca-point-reyes-beach")!;
const sharp = sites.find((site) => site.id === "sharp")!;
const groups = [
  ["north", "Crescent City", 48, 153],
  ["mendocino", "Caspar", 108, 153],
  ["reyes", "Point Reyes", 168, 166],
  ["monterey", "Monterey Bay", 228, 191],
  ["central", "Central Coast", 288, 208],
  ["channel", "Santa Barbara", 348, 225],
  ["south", "LA & Orange", 408, 263],
  ["sandiego", "San Diego", 468, 293],
  ["ocean", "Ocean Beach", 107, 212],
  ["funston", "Fort Funston", 193, 225],
  ["sharp", "Sharp Park", 385, 232],
  ["linda", "Linda Mar", 449, 219],
] as const;
const areas = groups.map(([id, name, y, x]) => ({
  id,
  name,
  x,
  y,
  items: sites.filter((l) => l.group === id),
}));
const areaOf = (site: Site) => areas.find((area) => area.id === site.group)!;
const pos = (site: Site) =>
  site.listed
    ? [18 + (site.lon + 129.05) * 35.1, (42.88 - site.lat) * 46.5]
    : [280 + (site.lon + 122.5) * 1690, (37.81 - site.lat) * 2140];

// IDs returned by YouTube oEmbed for operator-listed cameras at the last review.
const players: Record<string, string> = {
  "ca-historic-lifeboat-station": "-nsgwOCjgf0",
  "ca-monterey-bay": "fVa6-zCBR7A",
  "ca-cayucos-beach": "q3dxI4fJzKQ",
};
const inset = (site: Site) => insets[site.id as keyof typeof insets];
const shortName: Record<string, string> = {
  "ca-point-reyes-beach": "Point Reyes Beach",
  "ca-historic-lifeboat-station": "Lifeboat Station",
  "ca-seacliff-state-beach": "Seacliff",
  "ca-monterey-bay": "Aquarium",
  "ca-whalers-cove": "Whalers Cove",
  "ca-piedras-blancas-lighthouse": "Piedras Blancas",
  "ca-cayucos-beach": "Cayucos",
  "ca-morro-bay-harbor": "Morro Bay",
  "ca-pismo-beach": "Pismo",
  "ca-santa-barbara-waterfront": "Waterfront",
  "ca-anacapa-island": "Anacapa Island",
  "ca-santa-monica-pier": "Santa Monica",
  "ca-venice-beach": "Venice",
  "ca-aliso-beach": "Aliso Beach",
  "ca-scripps-pier": "Scripps Pier",
};
const stateCount = sites.filter((site) => site.listed).length;
const noArchive = "Archive unconfirmed";
function details(site: Site) {
  if (site.provider === "Surfline")
    return {
      feed: "Video",
      archive: "5 days · Premium",
      note: "Surfline includes today in the five days. You may need to sign in.",
    };
  switch (site.id) {
    case "ca-point-reyes-beach":
      return { feed: "15 min", archive: noArchive, note: "" };
    case "sharp":
      return { feed: "Video", archive: "Up to 12 h replay", note: "" };
    case "ca-monterey-bay":
      return {
        feed: "Video",
        archive: "Off-hours recording",
        note: "The aquarium may play a recording after hours. Check the player label.",
      };
    case "ca-santa-monica-pier":
      return { feed: "24/7 video", archive: noArchive, note: "" };
    case "ca-santa-barbara-waterfront":
      return { feed: "Varies by view", archive: noArchive, note: "" };
    case "ca-big-sur":
      return {
        feed: "Still image",
        archive: noArchive,
        note: "The operator does not list a refresh interval.",
      };
    case "ca-cayucos-beach":
      return {
        feed: "Video",
        archive: noArchive,
        note: "If the stream stalls, the operator also posts snapshots.",
      };
    default:
      return { feed: "Video", archive: noArchive, note: "" };
  }
}
function policy(site: Site) {
  if (site.id === "sharp" || players[site.id]) return "Optional YouTube player. No footage stored.";
  if (site.provider === "Surfline")
    return "External link only. Streaming terms require discussion with Surfline.";
  return "External link only. No independent embedding permission verified.";
}
function status(site: Site) {
  if (site.provider === "Surfline") return "Access check blocked by provider. Playback unverified.";
  if (site.id === "sharp") return "Operator page and four YouTube player references checked.";
  if (players[site.id])
    return "Provider page and YouTube player reference checked. Playback unverified.";
  return "Source page reached. Playback unverified.";
}
function exportCsv() {
  const rows = [
    [
      "Source list",
      "Location",
      "Area",
      "View",
      "Provider",
      "Approximate latitude",
      "Approximate longitude",
      "View link",
      "Provider page",
      "Access check",
      "Feed or refresh",
      "Replay",
      "Use on Civic Intelligence Lab",
      "Link review",
      "Directory or reference",
    ],
    ...sites.flatMap((site) =>
      site.links.map((link) => [
        site.listed ? "Coastal Commission" : "Local pilot",
        site.name,
        areaOf(site).name,
        link.label,
        site.provider,
        site.lat,
        site.lon,
        link.url,
        site.source,
        status(site),
        details(site).feed,
        details(site).archive,
        policy(site),
        checkDate,
        site.listed ? commission : site.provider === "Surfline" ? rewind : site.source,
      ]),
    ),
  ];
  const text = rows
    .map((row) => row.map((value) => '"' + String(value).replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "CivicIntel-coastal-cameras-" + checkDate + ".csv";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function MapPanel({ site, choose }: { site: Site; choose: (s: Site) => void }) {
  const local = !site.listed;
  const shown = areas.filter((area) => area.items[0].listed === site.listed);
  const [cx, cy] = pos(site);
  return (
    <div
      className={s.map}
      role="group"
      aria-label={local ? "San Francisco and Pacifica locations" : "California coastal regions"}
    >
      <svg viewBox="0 0 540 520" aria-hidden="true" className={s.base}>
        <defs>
          <pattern id="seaGrid" width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M44 0H0V44" stroke="#a5c9d1" strokeWidth=".85" fill="none" />
          </pattern>
          <clipPath id="ca">
            <path d={outline.california} />
          </clipPath>
        </defs>
        <rect width="540" height="520" fill="#dceff4" />
        <rect width="540" height="520" fill="url(#seaGrid)" />
        {local ? (
          <>
            <path d={outline.local} fill="#f5f2e6" stroke="#74a1a8" strokeWidth="1.5" />
            <path d={outline.parks} fill="#bbd7bd" />
            <path d={outline.lakes} fill="#b1d7e5" />
            <path d={outline.roads} stroke="#dad2c0" strokeWidth="1.7" fill="none" />
            <path d={outline.highways} stroke="#cd9b57" strokeWidth="2" fill="none" />
            <path d={outline.highways} stroke="#fff5cd" strokeWidth=".9" fill="none" />
            <g className={s.cities}>
              <text x="370" y="68">
                San Francisco
              </text>
              <text x="338" y="264">
                Daly City
              </text>
              <text x="441" y="330">
                San Bruno
              </text>
              <text x="353" y="415">
                Pacifica
              </text>
            </g>
            <path d="M278 236H542" stroke="#90998d" strokeDasharray="5 6" />
            <text className={s.ocean} x="54" y="300">
              Pacific Ocean
            </text>
          </>
        ) : (
          <>
            <image href={relief.src} x="0" y="-142" width="540" height="788" />
            <g transform="translate(18 0)">
              <path d={outline.california} fill="none" stroke="#65867a" strokeWidth="1.35" />
              <path
                d={outline.counties}
                clipPath="url(#ca)"
                fill="none"
                stroke="#c2cabc"
                strokeWidth=".95"
              />
            </g>
          </>
        )}
        {shown.map((area) => {
          const chosen = area.id === site.group;
          const [x, y] = pos(chosen ? site : area.items[0]);
          return (
            <g key={area.id}>
              <path
                d={`M${area.x - 2},${area.y} H${area.x + 8} L${x},${y}`}
                stroke={chosen ? "#a83b26" : "#56808a"}
                strokeWidth={chosen ? 2 : 1.25}
                fill="none"
              />
              {area.items.map((item) => (
                <circle
                  key={item.id}
                  cx={pos(item)[0]}
                  cy={pos(item)[1]}
                  r={local ? 7 : 4.8}
                  fill="#1a365d"
                  stroke="white"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r="14" fill="none" stroke="#a94121" strokeWidth="1.6" />
        <circle cx={cx} cy={cy} r="9" fill="#d95d39" stroke="white" strokeWidth="2.5" />
        <g transform="translate(504 40)" fill="#1e3a55">
          <text textAnchor="middle" y="-9" fontSize="15" fontWeight="700">
            N
          </text>
          <path d="M0-2 9 24 0 18-9 24Z" />
          <path fill="#fff" d="M0 3 6 20 0 16Z" />
        </g>
      </svg>
      {shown
        .flatMap((area) => area.items)
        .map((item) => {
          const [x, y] = pos(item);
          return (
            <button
              type="button"
              key={item.id}
              aria-label={"Select " + item.name}
              aria-pressed={item.id === site.id}
              title={item.name}
              className={s.point}
              style={{ left: x / 5.4 + "%", top: y / 5.2 + "%" }}
              onClick={() => choose(item)}
            />
          );
        })}
      {shown.map((area) => (
        <button
          type="button"
          key={area.id}
          aria-pressed={site.group === area.id}
          aria-label={
            area.name +
            ", " +
            area.items.length +
            (area.items.length > 1 ? " locations" : " location")
          }
          className={s.region}
          style={{ top: area.y / 5.2 + "%", right: (540 - area.x) / 5.4 + "%" }}
          onClick={() =>
            choose(
              area.items[
                site.group === area.id ? (area.items.indexOf(site) + 1) % area.items.length : 0
              ],
            )
          }
        >
          <span>
            {area.name}
            {area.items.length > 1 && <b>{area.items.length}</b>}
          </span>
        </button>
      ))}
    </div>
  );
}

function Icon({
  name,
}: {
  name:
    | "external"
    | "down"
    | "download"
    | "search"
    | "close"
    | "chevron"
    | "camera"
    | "pin"
    | "prev"
    | "next"
    | "play";
}) {
  const paths = {
    external: "M14 4h6v6m0-6L9 15M9 5H4v15h15v-5",
    down: "M12 3v17m-7-7 7 7 7-7",
    download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
    close: "M5 5l14 14M5 19 19 5",
    chevron: "m6 9 6 6 6-6",
    camera: "M3 7h4l2-3h6l2 3h4v12H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    pin: "M12 21S5 14 5 9a7 7 0 1 1 14 0c0 5-7 12-7 12ZM14.5 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
    prev: "M20 12H4m7-7-7 7 7 7",
    next: "M4 12h16m-7-7 7 7-7 7",
    play: "M6 4v16l13-8Z",
  };
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={s.icon}
    >
      <path d={paths[name]} />
    </svg>
  );
}

// All map paths use a local north-up projection at 30 SVG units per km.
// The NPS bearing is approximate. The arrow length does not encode viewing range.
function Locator({ site }: { site: Site }) {
  const m = inset(site);
  const reyes = site.id === "ca-point-reyes-beach";
  const text = reyes
    ? "Looking north-northeast from the Lighthouse Visitor Center."
    : site.id === "ca-anacapa-island"
      ? "The camera rotates around Landing Cove."
      : site.id === "ca-cayucos-beach"
        ? "The camera moves between several viewpoints."
        : site.id === "ca-scripps-pier"
          ? "View of La Jolla Shores from Scripps Pier."
          : site.id === "ca-santa-barbara-waterfront"
            ? "Choose a waterfront view on the operator’s page."
            : site.id === "ca-del-mar"
              ? "Choose a view from 17th Street or North Beach."
              : site.id === "sharp"
                ? "Four views from near Pacifica Pier."
                : "Approximate location · Viewing direction unconfirmed";
  return (
    <figure className={s.locator}>
      <svg
        viewBox="0 0 480 216"
        className={s.inset}
        role="img"
        aria-label={site.name + ", " + m.county + " County. " + text}
      >
        <defs>
          <pattern id="locatorGrid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M0 0H30V30" fill="none" stroke="#445f69" strokeOpacity=".15" />
          </pattern>
        </defs>
        <rect width="480" height="216" fill="#d9ecf1" />
        <path d={m.lines} fill="none" stroke="#a6cdd8" strokeWidth="1.1" />
        <path d={m.land} fill="#f5f1e5" fillRule="evenodd" />
        <path d={m.parks} fill="#c6ddc8" fillRule="evenodd" />
        <path d={m.land} fill="none" stroke="#587f82" strokeWidth="1.5" />
        <rect width="480" height="216" fill="url(#locatorGrid)" />
        {reyes && (
          <>
            <g transform="translate(176 157) rotate(22.5)">
              <path d="M0 0L-33 -118Q0 -128 33 -118Z" fill="#d95d39" opacity=".18" />
              <path d="M0 0V-119" stroke="#ae4022" strokeWidth="2.6" strokeDasharray="6 3" />
              <path d="M0 -130l-7 17 7-3 7 3Z" fill="#ae4022" />
            </g>
            <g className={s.mapText}>
              <text x="259" y="31">
                Point Reyes Beach
              </text>
              <text x="382" y="115" textAnchor="middle" className={s.bay}>
                Drakes Bay
              </text>
              <path d="M163 149L116 121H23" fill="none" stroke="#254b64" strokeWidth="1.3" />
              <text x="22" y="94">
                Lighthouse
              </text>
              <text x="22" y="113">
                Visitor Center
              </text>
            </g>
          </>
        )}
        <g transform={reyes ? "translate(176 157)" : "translate(240 105)"}>
          <circle r="19" fill="#fff" stroke="#a94627" strokeWidth="1.5" />
          <circle r="15.5" fill="#a94224" />
          <g
            transform="translate(-10 -10)"
            fill="none"
            stroke="white"
            strokeWidth="1.7"
            strokeLinejoin="round"
          >
            <path d="M1 6h4l2-3h6l2 3h4v11H1Z" />
            <circle cx="10" cy="11" r="3.6" />
          </g>
        </g>
        <g transform="translate(452 29)" fill="#19395d">
          <text textAnchor="middle" fontWeight="650" fontSize="15" y="-5">
            N
          </text>
          <path d="M0 0L8 21 0 16 -8 21Z" />
        </g>
        <g className={s.mapTag}>
          <rect x="13" y="177" width="116" height="28" rx="5" fill="white" opacity=".94" />
          <path d="M21 188v6h60v-6" fill="none" stroke="#19395d" strokeWidth="2" />
          <text x="86" y="196">
            2 km
          </text>
          <rect x="279" y="177" width="188" height="28" rx="5" fill="white" opacity=".94" />
          <text x="373" y="196" textAnchor="middle">
            {site.lat.toFixed(2)}°N · {Math.abs(site.lon).toFixed(2)}°W
          </text>
        </g>
      </svg>
      <figcaption>
        <Icon name={reyes ? "camera" : "pin"} />
        {text}
      </figcaption>
    </figure>
  );
}

function Stream({ site, standalone }: { site: Site; standalone: boolean }) {
  const [view, setView] = useState(0);
  const [playing, play] = useState(false);
  const active = site.links[view];
  const videoId = site.id === "sharp" ? active.url.split("v=")[1] : players[site.id];
  const player = Boolean(videoId) && !standalone;
  const meta = details(site);
  return (
    <>
      {site.links.length > 1 && (
        <div className={s.views} role="group" aria-label="Choose a view">
          {site.links.map((v, i) => (
            <button type="button" key={v.url} aria-pressed={view === i} onClick={() => setView(i)}>
              {v.label}
            </button>
          ))}
        </div>
      )}
      {player && playing ? (
        <iframe
          key={active.url}
          className={s.player}
          title={site.name + " · " + active.label}
          src={"https://www.youtube-nocookie.com/embed/" + videoId + "?playsinline=1"}
          allow="encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <Locator site={site} />
      )}
      <div className={s.readout}>
        <span>{meta.feed}</span>
        <span>{meta.archive}</span>
      </div>
      <div className={s.ctas}>
        <a href={active.url} target="_blank" rel="noopener noreferrer">
          {site.id === "ca-santa-barbara-waterfront" ? "Browse live cameras" : "Open live camera"}{" "}
          <Icon name="external" />
        </a>
        {player && (
          <button type="button" onClick={() => play(!playing)}>
            <Icon name={playing ? "close" : "play"} />
            {playing ? "Close player" : "Load YouTube"}
          </button>
        )}
        {site.id === "sharp" && (
          <a className={s.more} href={site.source} target="_blank" rel="noopener noreferrer">
            All views <Icon name="external" />
          </a>
        )}
      </div>
      {meta.note && <p className={s.note}>{meta.note}</p>}
    </>
  );
}
function Station({
  site,
  standalone,
  choose,
  advance,
}: {
  site: Site;
  standalone: boolean;
  choose: (site: Site) => void;
  advance: (n: number) => void;
}) {
  const area = areaOf(site);
  const caption =
    site.id === "ca-point-reyes-beach"
      ? "Where does wet sand give way to dry sand? Compare the same stretch of beach at similar tides."
      : site.question;
  return (
    <article className={s.station}>
      <div className={s.switcher}>
        <span className={s.micro}>
          {inset(site).county} County · {site.kind}
        </span>
        <div>
          <button aria-label="Previous location" onClick={() => advance(-1)}>
            <Icon name="prev" />
          </button>
          <button aria-label="Next location" onClick={() => advance(1)}>
            <Icon name="next" />
          </button>
        </div>
      </div>
      <div className={s.selection}>
        <h2 aria-live="polite">
          {site.name}
          <Icon name="chevron" />
        </h2>
        <select
          aria-label="Camera location"
          value={site.id}
          onChange={(e) => choose(sites.find((x) => x.id === e.target.value) ?? first)}
        >
          {areas
            .filter((g) => g.items[0].listed === site.listed)
            .map((g) => (
              <optgroup key={g.id} label={g.name}>
                {g.items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </optgroup>
            ))}
        </select>
      </div>
      <p className={s.by}>{site.provider}</p>
      {area.items.length > 1 && (
        <div className={s.neighbors} role="group" aria-label={"Locations in " + area.name}>
          {area.items.map((item) => (
            <button
              key={item.id}
              aria-pressed={item.id === site.id}
              onClick={() => choose(item)}
              title={item.name}
              aria-label={"Show " + (shortName[item.id] ?? item.name)}
            >
              {shortName[item.id] ?? item.name}
            </button>
          ))}
        </div>
      )}
      <Stream key={site.id} site={site} standalone={standalone} />
      <div className={s.tip}>
        <span className={s.micro}>What to look for</span>
        <p>{caption}</p>
      </div>
    </article>
  );
}

export default function CameraAtlas({ standalone = false }: { standalone?: boolean }) {
  const [site, setSite] = useState(first);
  const [search, filter] = useState("");
  const [scope, limit] = useState("all");
  const home = standalone ? "https://civicintel.world/" : "/";

  const pool = sites.filter((x) => x.listed === site.listed);
  const matched = sites.filter(
    (x) =>
      (scope === "all" || x.listed === (scope === "state")) &&
      [
        x.name,
        x.provider,
        x.kind,
        inset(x).county,
        areaOf(x).name,
        x.listed ? "" : x.id === "sharp" || x.id === "linda" ? "Pacifica" : "San Francisco",
        ...x.links.map((v) => v.label),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  useEffect(() => {
    function sync() {
      setSite(
        sites.find((x) => x.id === new URLSearchParams(location.search).get("site")) ?? first,
      );
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  function choose(next: Site) {
    setSite(next);
    if (!standalone) {
      const u = new URL(location.href);
      u.searchParams.set("site", next.id);
      u.hash = "";
      history.replaceState(history.state, "", u);
    }
  }
  function advance(n: number) {
    choose(pool[(pool.indexOf(site) + n + pool.length) % pool.length]);
  }
  return (
    <div className={a.page + " " + s.root} id="top">
      <a className={a.skip} href="#map">
        Skip to map
      </a>
      <CoastHeader page="cameras" standalone={standalone} />
      <main className={a.container}>
        <section className={s.intro}>
          <p className={s.micro}>Coastal observations · {sites.length} locations</p>
          <h1>California coastal cameras</h1>
          <p>Find a coastal camera, see who runs it and check whether you can replay footage.</p>
          <a className={s.jump} href="#directory">
            Search the directory <Icon name="down" />
          </a>
        </section>
        <section id="map" tabIndex={-1} aria-label="Explore camera locations" className={s.work}>
          <div className={s.left}>
            <div className={s.dock}>
              <div className={s.tabs} role="group" aria-label="Map area">
                <button aria-pressed={site.listed} onClick={() => !site.listed && choose(first)}>
                  California <b>{stateCount}</b>
                </button>
                <button aria-pressed={!site.listed} onClick={() => site.listed && choose(sharp)}>
                  SF &amp; Pacifica <b>{sites.length - stateCount}</b>
                </button>
              </div>
            </div>
            <MapPanel site={site} choose={choose} />
            <div className={s.legend}>
              <span>
                <i />
                Selected
              </span>
              <span className={s.legendHint}>
                {site.listed ? "Select a region to explore" : "Approximate locations"}
              </span>
              <a href="#location" aria-live="polite">
                {site.name} <Icon name="down" />
              </a>
            </div>
          </div>
          <div id="location" tabIndex={-1} className={s.right}>
            <Station site={site} standalone={standalone} choose={choose} advance={advance} />
          </div>
        </section>
        <div className={s.cite}>
          <span>
            <a href={commission} target="_blank" rel="noopener noreferrer">
              California Coastal Commission <Icon name="external" />
            </a>{" "}
            · {stateCount} locations plus {sites.length - stateCount} local additions. Pins are
            approximate.
          </span>
          <a href="#methods">
            Sources and methods <Icon name="down" />
          </a>
        </div>
        <section className={s.directory} id="directory" aria-labelledby="dir-title">
          <div className={s.heading}>
            <h2 id="dir-title">Camera directory</h2>
            <button onClick={exportCsv}>
              <Icon name="download" />
              Download full CSV
            </button>
          </div>
          <p className={s.hint}>
            Select a location to see it on the map. Use the external link to open the operator’s
            page.
          </p>
          <div className={s.panel}>
            <div className={s.filters}>
              <label>
                <Icon name="search" />
                <input
                  type="search"
                  aria-label="Search by location, county or provider"
                  placeholder="Search by location or provider"
                  value={search}
                  onChange={(e) => filter(e.target.value)}
                />
              </label>
              <select
                aria-label="Filter source"
                value={scope}
                onChange={(e) => limit(e.target.value)}
              >
                <option value="all">All sources</option>
                <option value="state">Commission directory</option>
                <option value="pilot">SF &amp; Pacifica</option>
              </select>
              <span className={s.micro} role="status">
                {matched.length} of {sites.length} locations
              </span>
            </div>
            <div
              className={s.list}
              key={scope + ":" + search}
              tabIndex={0}
              role="region"
              aria-label="Camera results"
            >
              <table aria-label="Camera operators and replay availability">
                <thead>
                  <tr>
                    <th scope="col">Location</th>
                    <th scope="col">Operator</th>
                    <th scope="col">Feed or refresh · Archive</th>
                    <th scope="col">Open</th>
                  </tr>
                </thead>
                <tbody>
                  {matched.map((item) => {
                    const meta = details(item);
                    return (
                      <tr key={item.id} data-current={item.id === site.id}>
                        <th scope="row">
                          <button
                            aria-pressed={item.id === site.id}
                            onClick={() => {
                              choose(item);
                              const target = document.getElementById(
                                window.matchMedia("(max-width: 820px)").matches
                                  ? "location"
                                  : "map",
                              );
                              target?.focus({ preventScroll: true });
                              target?.scrollIntoView({ block: "start" });
                            }}
                          >
                            {item.name}
                          </button>
                        </th>
                        <td>{item.provider}</td>
                        <td>
                          <span className={s.feed}>{meta.feed}</span>
                          <span className={s.replay}>{meta.archive}</span>
                        </td>
                        <td>
                          <a
                            href={item.source}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={"Open " + item.name}
                            aria-label={"Open " + item.name + " on the operator’s website"}
                          >
                            <Icon name="external" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!matched.length && (
                <p>
                  No matching locations.{" "}
                  <button
                    onClick={() => {
                      filter("");
                      limit("all");
                    }}
                  >
                    Clear filters
                  </button>
                </p>
              )}
            </div>
          </div>
          <p className={s.footnote}>
            “Video” describes the feed format. Check the player for outages or recordings. “Archive
            unconfirmed” means we couldn’t verify public replay.
          </p>
        </section>
        <section className={s.methods} id="methods" aria-labelledby="method-title">
          <h2 id="method-title">What the cameras can show</h2>
          <p>
            Compare the same view at similar tides and times of year. Waves, fog and a change in
            camera angle can hide a stretch of beach. A single image cannot establish how far the
            shoreline moved.
          </p>
          <div className={a.reading}>
            <details>
              <summary>How do I read the maps?</summary>
              <p>
                Each local map covers about 16 km from west to east. The camera icon marks the area.
                The <a href={first.source}>National Park Service</a> describes the Point Reyes view
                as north-northeast and updates the image every 15 minutes. The arrow shows that
                direction. Its length does not indicate how far you can see.
              </p>
              <p>
                We leave out the arrow when the view changes or the direction is uncertain. The pale
                lines offshore follow the shape of the coast. They don’t measure water depth. The
                insets use{" "}
                <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.2023.html">
                  Census boundaries
                </a>{" "}
                and{" "}
                <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2023.html">
                  TIGER/Line park areas
                </a>
                .
              </p>
            </details>
            <details>
              <summary>Where do the links come from?</summary>
              <p>
                We selected 20 surface views from the{" "}
                <a href={commission}>California Coastal Commission’s list</a>. The Commission lists
                cameras run by other organizations. We left out the inland Smith River view, the
                underwater feed and a Huntington Beach link we couldn’t verify.
              </p>
              <p>
                Our local sources are <a href="https://pacificaview.net/livecam/">PacificaView</a>,{" "}
                <a href="https://flyfunston.org/">Fellow Feathers</a> and Surfline. Surfline blocked
                our automated check. We kept its Ocean Beach and Linda Mar listings for manual
                review. The old OceanBeach.org image returned a 404.
              </p>
              <p>
                The directory uses a December 31, 2026 link review. A working page can still show a
                recording or an offline camera. The CSV gives each view link its own row and records
                what we could verify. Pins represent areas, not exact camera positions.
              </p>
            </details>
            <details>
              <summary>Can I replay or reuse footage?</summary>
              <p>
                Check the host’s terms before saving or sharing images. PacificaView describes a
                12-hour rewind. You can load a YouTube player for those four views, the Historic
                Lifeboat Station, Monterey Bay Aquarium and Cayucos. The offline preview links to
                the sources instead. If a stream changes, check the operator’s page. Civic Intelligence Lab
                stores no footage.
              </p>
              <p>
                Surfline describes <a href={rewind}>five days of Premium replay</a> and asks
                publishers to <a href={licensing}>discuss streaming terms</a>. The other links open
                at the source. An unconfirmed replay window means we could not verify an archive.
              </p>
            </details>
            <details>
              <summary>How do we measure shoreline change?</summary>
              <p>
                Start with{" "}
                <a href={sources.surveys}>221 USGS surveys of Ocean Beach from 2004 to 2021</a>.
                Compare the same reference elevation along fixed lines across the beach. Measure
                bluff retreat separately. We still need comparable surveys to build a 20-year
                record. <a href={home + "coast/surveys"}>Explore the historical surveys.</a>{" "}
                <a href={home + "coast/satellite" + (site.listed ? "" : "?site=" + site.id)}>
                  Compare satellite images.
                </a>
              </p>
              <p>
                The statewide background uses{" "}
                <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">
                  Mapzen Terrain Tiles
                </a>{" "}
                with elevations and seafloor data from USGS, NOAA ETOPO1 and other contributors. Map
                outlines use{" "}
                <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.2023.html">
                  2023 Census cartographic boundaries
                </a>
                . The local map adds roads, water and parks from{" "}
                <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2023.html">
                  TIGER/Line
                </a>
                . These simplified maps are for finding areas only.
              </p>
            </details>
          </div>
        </section>
      </main>
      <footer className={a.footer}>
        <div className={a.container + " " + a.footLine}>
          <span>© Civic Intelligence Lab</span>
          <a className={a.under} href={home}>
            Back to Civic Intelligence Lab <Arrow />
          </a>
        </div>
      </footer>
    </div>
  );
}
