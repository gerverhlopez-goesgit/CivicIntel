"use client";

import { useEffect, useState } from "react";
import { Mark, Arrow } from "../Graphics";
import { sources } from "../coastData";
import CoastArt from "../CoastArt";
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
const first = sites[2];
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
    ? [(site.lon + 129.05) * 35.1, (42.88 - site.lat) * 46.5]
    : [280 + (site.lon + 122.5) * 1690, (37.81 - site.lat) * 2140];

// IDs returned by YouTube oEmbed for operator-listed cameras at the last review.
const players: Record<string, string> = {
  "ca-historic-lifeboat-station": "-nsgwOCjgf0",
  "ca-monterey-bay": "fVa6-zCBR7A",
  "ca-cayucos-beach": "q3dxI4fJzKQ",
};
function replay(site: Site) {
  if (site.id === "sharp") return "Up to 12 hours on YouTube, according to PacificaView.";
  if (site.provider === "Surfline")
    return "Surfline lists five days including today for Premium members. Access can vary.";
  if (site.id === "ca-point-reyes-beach")
    return "NPS reports a new image every 15 minutes. Public archive unconfirmed.";
  if (site.id === "ca-monterey-bay")
    return "The aquarium may show recordings after hours. Check the player label.";
  return "Public replay window unconfirmed.";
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
      "Replay",
      "Use on CivicIntel",
      "Reviewed",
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
        replay(site),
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
            <path d={outline.neighbors} fill="#e9e6db" stroke="#cac5b5" strokeWidth="1" />
            <path fill="#e9e6db" d="M419 479L524 471L540 471V520H442Z" />
            <path
              d={outline.california}
              fill="#f5f2e6"
              stroke="#8ba59d"
              strokeWidth="1.65"
              fillRule="evenodd"
            />
            <path
              d={outline.counties}
              clipPath="url(#ca)"
              fill="none"
              stroke="#c2cabc"
              strokeWidth=".95"
            />
            <text className={s.state} x="235" y="144" transform="rotate(56 235 144)">
              CALIFORNIA
            </text>
            <text className={s.ocean} x="8" y="401" transform="rotate(46 8 401)">
              Pacific Ocean
            </text>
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
                  fill="#1e3a8a"
                  stroke="white"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r="14" fill="none" stroke="#a83b26" strokeWidth="1.6" />
        <circle cx={cx} cy={cy} r="9" fill="#c84b31" stroke="white" strokeWidth="2.5" />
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
          className={s.region}
          style={{ top: area.y / 5.2 + "%", right: (540 - area.x) / 5.4 + "%" }}
          onClick={() => choose(area.items[0])}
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

function Station({ site, standalone }: { site: Site; standalone: boolean }) {
  const [view, setView] = useState(0);
  const [playing, play] = useState(false);
  const active = site.links[view];
  const videoId = site.id === "sharp" ? active.url.split("v=")[1] : players[site.id];
  const player = Boolean(videoId) && !standalone;
  const isSurf = site.provider === "Surfline";
  return (
    <article className={s.station}>
      <div aria-live="polite">
        <p className={s.micro}>
          {site.listed
            ? "Commission directory"
            : site.id === "sharp" || site.id === "linda"
              ? "Pacifica"
              : "San Francisco"}{" "}
          · {site.kind}
        </p>
        <h2>{site.name}</h2>
        <p className={s.by}>{site.provider}</p>
      </div>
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
        <div className={s.art}>
          <CoastArt />
          {["Harbor", "Pier"].includes(site.kind) && (
            <svg viewBox="0 0 800 450" className={s.pier} aria-hidden="true">
              <path d="M-20 242 L375 269 L375 284 L-20 262Z" fill="#203f49" />
              <g stroke="#213b43" fill="none">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <g
                    key={i}
                    transform={`translate(${5 + i * 58} ${250 + i * 3.6}) scale(${1 - i * 0.085})`}
                  >
                    <path strokeWidth="9" d="M0 2v98M21 1v92" />
                    <path strokeWidth="3" d="M-5 7l25 64M25 7L0 71M0 0V-35" />
                    <path stroke="#e6ffff" strokeWidth="3" d="M-13 100h32M14 94h19" />
                  </g>
                ))}
                <path strokeWidth="3" d="M0 214L354 255M0 230L354 263" />
              </g>
              <path d="M230 261V230L265 209L301 232V267Z" fill="#fbdeb0" />
              <path d="M218 232L265 201L314 237L300 236L265 214L231 233Z" fill="#af4426" />
              <path d="M254 264V238h20v28Z" fill="#294c53" />
            </svg>
          )}
          <span>Coastal illustration</span>
        </div>
      )}
      <div className={s.ctas}>
        {player && (
          <button
            type="button"
            className={playing ? a.ghost : a.primary}
            onClick={() => play(!playing)}
          >
            {playing ? "Close player" : "Load YouTube player"}
          </button>
        )}
        <a
          className={player ? a.inlineLink : a.primary}
          href={active.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className={player ? a.under : undefined}>
            {site.id === "sharp"
              ? "Open YouTube"
              : isSurf
                ? "Open Surfline"
                : site.id === "ca-santa-barbara-waterfront"
                  ? "Browse cameras"
                  : "Open camera"}
          </span>
          <Arrow up />
        </a>
      </div>
      <p className={s.note}>
        {replay(site)} {isSurf ? "The provider may ask you to sign in." : ""}
        {site.id === "sharp" && (
          <>
            {" "}
            <a href={site.source} className={a.under} target="_blank" rel="noopener noreferrer">
              All four views ↗
            </a>
          </>
        )}
      </p>
      <div className={s.tip}>
        <span className={s.micro}>What to look for</span>
        <p>{site.question}</p>
      </div>
    </article>
  );
}

export default function CameraAtlas({ standalone = false }: { standalone?: boolean }) {
  const [site, setSite] = useState(first);
  const [search, filter] = useState("");
  const [scope, limit] = useState("all");
  const home = standalone ? "https://civicintel.world/" : "/";
  const area = areaOf(site);
  const pool = sites.filter((x) => x.listed === site.listed);
  const matched = sites.filter(
    (x) =>
      (scope === "all" || x.listed === (scope === "state")) &&
      [
        x.name,
        x.provider,
        x.kind,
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
    <div className={a.page + " " + s.root}>
      <a className={a.skip} href="#map">
        Skip to map
      </a>
      <header className={a.header}>
        <div className={a.container + " " + s.bar}>
          <a className={a.brand} href={home}>
            <Mark />
            Civic Intelligence Lab
          </a>
          <nav aria-label="Cameras">
            <a className={a.under} href="#directory">
              Directory
            </a>
            <a className={a.under} href="#methods">
              Sources
            </a>
            <a className={a.under} href={home + "#coastal-costs"}>
              Who pays?
            </a>
          </nav>
        </div>
      </header>
      <main className={a.container}>
        <section className={s.intro}>
          <p className={s.micro}>
            California Policy Atlas <b> / </b> Field observations
          </p>
          <h1>
            California coastal <span>cameras.</span>
          </h1>
          <p>Select a coastal area to find cameras, operators and replay options.</p>
        </section>
        <section id="map" tabIndex={-1} aria-label="Explore camera locations" className={s.work}>
          <div className={s.left}>
            <div className={s.tabs} role="group" aria-label="Map area">
              <button aria-pressed={site.listed} onClick={() => choose(first)}>
                California <b>20</b>
              </button>
              <button aria-pressed={!site.listed} onClick={() => choose(sharp)}>
                SF &amp; Pacifica <b>4</b>
              </button>
            </div>
            <MapPanel site={site} choose={choose} />
            <div className={s.legend}>
              <span>
                <i />
                Selected area
              </span>
              <span>Approximate locations · {site.listed ? "Statewide" : "Local pilot"}</span>
            </div>
          </div>
          <div id="location" tabIndex={-1} className={s.right}>
            <div className={s.switcher}>
              <button aria-label="Previous location" onClick={() => advance(-1)}>
                <Arrow />
              </button>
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
              <button aria-label="Next location" onClick={() => advance(1)}>
                <Arrow />
              </button>
            </div>
            {area.items.length > 1 && (
              <p className={s.index}>
                {area.name} · {area.items.indexOf(site) + 1} of {area.items.length} locations
              </p>
            )}
            <Station site={site} standalone={standalone} key={site.id} />
          </div>
        </section>
        <div className={s.cite}>
          <span>
            Statewide locations come from the{" "}
            <a href={commission}>California Coastal Commission directory ↗</a>. The local pilot
            adds four areas from other sources.
          </span>
          <a className={a.under} href="#methods">
            How we checked the links ↓
          </a>
        </div>
        <section className={s.directory} id="directory" aria-labelledby="dir-title">
          <div className={s.heading}>
            <h2 id="dir-title">Camera directory</h2>
            <button className={a.ghost} onClick={exportCsv}>
              Download directory CSV ↓
            </button>
          </div>
          <div className={s.filters}>
            <input
              type="search"
              aria-label="Search by location or provider"
              placeholder="Search by location or provider"
              value={search}
              onChange={(e) => filter(e.target.value)}
            />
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
          <div className={s.list}>
            {matched.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  choose(item);
                  const target = document.getElementById(
                    window.matchMedia("(max-width: 820px)").matches ? "location" : "map",
                  );
                  target?.focus({ preventScroll: true });
                  target?.scrollIntoView({ block: "start" });
                }}
              >
                <span>{item.name}</span>
                <small>{item.provider}</small>
                <em>{item.listed ? "Directory" : "Pilot"}</em>
                <Arrow />
              </button>
            ))}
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
                We checked links on December 31, 2026. A working page can still show a recording or
                an offline camera. The CSV gives each view link its own row and records what we
                could verify. Pins represent areas, not exact camera positions.
              </p>
            </details>
            <details>
              <summary>Can I replay or reuse footage?</summary>
              <p>
                Check the host’s terms before saving or sharing images. PacificaView describes a
                12-hour rewind. You can load a YouTube player for those four views, the Historic
                Lifeboat Station, Monterey Bay Aquarium and Cayucos. The offline preview links to
                the sources instead. If a stream changes, check the operator’s page. CivicIntel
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
                Map outlines use{" "}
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
          <span>© 2026 Civic Intelligence Lab</span>
          <a className={a.under} href={home}>
            Back to CivicIntel →
          </a>
        </div>
      </footer>
    </div>
  );
}
