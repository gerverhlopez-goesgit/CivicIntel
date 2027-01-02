"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Mark } from "./Graphics";
import a from "./atlas.module.css";
import s from "./coastHeader.module.css";

const labSections = {
  about: [
    ["Mission", "#mission"],
    ["Founder", "#team"],
    ["Research process", "#approach"],
    ["Principles", "#principles"],
    ["Projects", "#work"],
  ],
  investigations: [
    ["Research questions", "#investigation-cards"],
    ["Published projects", "/#research"],
  ],
  sugar: [
    ["Policy research", "#research"],
    ["Network", "#network"],
    ["Policy timeline", "#history"],
    ["Economic costs", "#impact"],
    ["Consumer behavior", "#behavior"],
    ["Sources and methods", "#methods"],
    ["Open interactive network", "/projects/sugar-power/network"],
  ],
  housing: [
    ["Research question", "#question"],
    ["Funding", "#funding"],
    ["Institutions", "#institutions"],
    ["Methods", "#methods"],
    ["Sources", "#sources"],
    ["Open interactive network", "/projects/homelessness/network"],
  ],
  air: [
    ["County map", "#map"],
    ["Two quick experiments", "#learn"],
    ["Your community", "#community"],
    ["County data", "#counties"],
    ["About the data", "#methods"],
  ],
  economics: [
    ["Calculator", "#calculator"],
    ["Air quality map", "/pollution#map"],
  ],
  sugarNet: [
    ["Network controls", "#graph"],
    ["Reading the data", "#guide"],
    ["Read the study", "/projects/sugar-power"],
  ],
  housingNet: [
    ["Network controls", "#graph"],
    ["Reading the data", "#guide"],
    ["Read the study", "/projects/homelessness"],
  ],
} as const;
export type LabPage = keyof typeof labSections;
const sections = {
  ...labSections,
  home: [
    ["Ocean Beach", "#ocean-beach"],
    ["Project costs", "#costs"],
    ["Sea level scenarios", "#sea-level"],
    ["Who pays?", "#coastal-costs"],
    ["Featured research", "#research"],
    ["Air quality", "#air-quality"],
  ],
  coast: [
    ["Ocean Beach", "#ocean-beach"],
    ["Project costs", "#costs"],
    ["Sea level scenarios", "#sea-level"],
    ["Sources", "#sources"],
    ["Continue exploring", "#explore"],
  ],
  shoreline: [
    ["Compare all seven beaches", "#compare"],
    ["Local economics", "#cost"],
    ["Methods", "#methods"],
  ],
  satellite: [
    ["Image comparison", "#compare"],
    ["Four pixels, one label", "#learn"],
    ["Local costs", "#costs"],
    ["Sources", "#sources"],
  ],
  surveys: [
    ["Tide experiment", "#tide-test"],
    ["Study sites", "#sites"],
    ["Records", "#records"],
    ["Sources", "#methods"],
  ],
  cameras: [
    ["Camera map", "#map"],
    ["Camera directory", "#directory"],
    ["Sources", "#methods"],
  ],
} as const;

type Page = keyof typeof sections;
type Props = { page: Page; standalone: boolean; cameraSite?: string };
type Destination = { page: Page | "shadow"; name: string; path: string; short?: string; hint?: string };
const coast: Destination[] = [
  {
    page: "coast",
    name: "Ocean Beach study",
    short: "Overview",
    path: "/coast",
    hint: "Protection costs and sea level",
  },
  {
    page: "shoreline",
    name: "Shoreline explorer",
    short: "Shoreline",
    path: "/coast/shoreline",
    hint: "Change at seven California beaches",
  },
  {
    page: "surveys",
    name: "Historical surveys",
    short: "Surveys",
    path: "/coast/surveys",
    hint: "Ocean Beach survey records",
  },
  {
    page: "satellite",
    name: "Satellite imagery",
    short: "Satellite",
    path: "/coast/satellite",
    hint: "Compare Sentinel-2 images",
  },
  {
    page: "cameras",
    name: "Coastal cameras",
    short: "Cameras",
    path: "/coast/cameras",
    hint: "Find a view along the coast",
  },
];
const pollution: Destination[] = [
  {
    page: "air",
    name: "California Pollution Atlas",
    path: "/pollution",
    hint: "Compare counties on the map",
  },
  {
    page: "economics",
    name: "Pollution economics",
    path: "/pollution/economics",
    hint: "Estimate the value of cleaner air",
  },
];
const research: Destination[] = [
  { page: "home", name: "Compare living costs", path: "/#living" },
  { page: "home", name: "Featured research & tools", path: "/#research" },
  { page: "investigations", name: "Proposed investigations", path: "/investigations" },
  { page: "about", name: "Research process", path: "/about#approach" },
];
// The full-screen study has its own six-view toolbar.
const coastMenu: Destination[] = [
  ...coast,
  {
    page: "shadow",
    name: "The Shadow Shoreline",
    path: "/coast/shadow-shoreline",
    hint: "Compare adaptation options at Ocean Beach",
  },
];
const navigation = [
  { name: "California Coast", items: coastMenu },
  { name: "Pollution", items: pollution },
  { name: "Sugar Policy", path: "/projects/sugar-power", pages: ["sugar", "sugarNet"] },
  { name: "Homelessness", path: "/projects/homelessness", pages: ["housing", "housingNet"] },
  { name: "Research", items: research },
  { name: "About", path: "/about", pages: ["about"] },
] as const;

function Icon({ kind }: { kind: "waves" | "menu" | "close" | "down" | "contents" | "next" }) {
  const paths = {
    waves: "M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0",
    menu: "M3 5h18M3 12h18M3 19h18",
    close: "M5 5l14 14M19 5 5 19",
    contents: "M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5",
    down: "M5 9l7 7 7-7",
    next: "M5 12h14m-6-6 6 6-6 6",
  };
  return (
    <svg
      className={s[kind]}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={paths[kind]} />
    </svg>
  );
}

// The entrance is CSS-only. Replay on deliberate hover or keyboard focus.
function replaySunrise(link: HTMLAnchorElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sky = link.querySelector<HTMLElement>("." + s.sunrise);
  if (!sky || typeof sky.animate !== "function") return;
  if (sky.getAnimations({ subtree: true }).some((a) => a.playState === "running")) return;
  Array.from(sky.children).forEach((panel, i) => {
    panel.animate([{ opacity: 0 }, { opacity: 0.77, offset: 0.22 }, { opacity: 0 }], {
      duration: 980,
      easing: "ease-in-out",
      delay: i * 92,
    });
  });
}

export default function CoastHeader({ page, standalone, cameraSite }: Props) {
  const uid = useId();
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const onCoast = coast.some((item) => item.page === page);
  const prefix = standalone ? "https://civicintel.world" : "";
  const href = (path: string) =>
    path.startsWith("#")
      ? path
      : page === "home" && path.startsWith("/#")
        ? path.slice(1)
        : prefix + path;
  function url(item: Destination) {
    if (item.page === page && !item.path.includes("#")) return "#top";
    return (
      href(item.path) +
      (item.page === "cameras" && cameraSite ? "?site=" + encodeURIComponent(cameraSite) : "")
    );
  }
  function close() {
    setOpen(null);
    setMobile(false);
  }
  function toggle(key: string) {
    setOpen((prev) => (prev === key ? null : key));
  }
  useEffect(() => {
    const outside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    };
    const breakpoint = window.matchMedia("(max-width: 959px)");
    breakpoint.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("pageshow", close);
    return () => {
      breakpoint.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("pageshow", close);
    };
  }, []);
  const indexButton = (
    <div className={s.index}>
      <button
        type="button"
        className={s.indexButton}
        title="On this page"
        aria-label="On this page"
        aria-controls={uid + "-index"}
        aria-expanded={open === "index"}
        onClick={() => {
          setMobile(false);
          toggle("index");
        }}
      >
        <Icon kind="contents" />
        <span>On this page</span>
        <Icon kind="down" />
      </button>
      <div
        role="navigation"
        id={uid + "-index"}
        hidden={open !== "index"}
        className={s.panel}
        aria-label="On this page"
      >
        <span className={s.caption}>On this page</span>
        {sections[page].map(([text, path]) => (
          <a key={path} href={href(path)}>
            {text}
          </a>
        ))}
      </div>
    </div>
  );
  return (
    <header
      ref={root}
      className={s.shell}
      data-coastal={onCoast}
      onFocus={({ target, currentTarget }) => {
        if (mobile && !target.closest('[data-main], [aria-label="Main"]')) setMobile(false);
        if (open) {
          const button = currentTarget.querySelector(
            'button[aria-expanded="true"]:not([data-main])',
          );
          if (!button?.parentElement?.contains(target)) setOpen(null);
        }
      }}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest("a")) close();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || (!mobile && !open)) return;
        event.preventDefault();
        const target = open
          ? root.current?.querySelector<HTMLButtonElement>(
              'button[aria-expanded="true"]:not([data-main])',
            )
          : root.current?.querySelector<HTMLButtonElement>("button[data-main]");
        if (open) setOpen(null);
        else setMobile(false);
        target?.focus();
      }}
    >
      <div className={a.container + " " + s.primary}>
        <a
          className={s.brand}
          href={page === "home" ? "#top" : href("/")}
          aria-label="Civic Intelligence Lab home"
          onPointerEnter={onCoast ? (event) => {
            if (event.pointerType === "mouse") replaySunrise(event.currentTarget);
          } : undefined}
          onFocus={onCoast ? (event) => {
            if (event.currentTarget.matches(":focus-visible")) replaySunrise(event.currentTarget);
          } : undefined}
        >
          {onCoast && (
            <span className={s.sunrise} aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <span key={i} style={{ animationDelay: i * 165 + "ms" }} />
              ))}
            </span>
          )}
          <Mark coastal={onCoast} />
          <span className={s.wordmark}>Civic <span>Intelligence Lab</span></span>
        </a>
        <button
          data-main
          type="button"
          className={s.trigger}
          aria-controls={uid + "-main"}
          aria-expanded={mobile}
          onClick={() => {
            setOpen(null);
            setMobile(!mobile);
          }}
        >
          <Icon kind={mobile ? "close" : "menu"} />
          {mobile ? "Close" : "Menu"}
        </button>
        <div
          role="navigation"
          id={uid + "-main"}
          aria-label="Main"
          className={s.main}
          data-visible={mobile}
        >
          {navigation.map((entry, i) => {
            if ("path" in entry) {
              const current = entry.pages.some((p) => p === page);
              return (
                <a
                  key={entry.name}
                  className={s.link}
                  href={entry.pages[0] === page ? "#top" : href(entry.path)}
                  data-active={current}
                  aria-current={entry.pages[0] === page ? "page" : undefined}
                >
                  {entry.name}
                </a>
              );
            }
            const expanded = open === entry.name;
            const active =
              (entry.items === coastMenu && page === "home") ||
              entry.items.some((item) => item.page === page && !item.path.includes("#"));
            return (
              <div key={entry.name} className={s.group}>
                <button
                  type="button"
                  className={s.link}
                  aria-controls={uid + "-" + i}
                  aria-expanded={expanded}
                  data-active={active}
                  onClick={() => toggle(entry.name)}
                >
                  {entry.name}
                  <Icon kind="down" />
                </button>
                <div hidden={!expanded} className={s.panel} id={uid + "-" + i}>
                  {entry.items.map((item) => (
                    <a
                      key={item.path}
                      href={url(item)}
                      aria-current={
                        item.page === page && !item.path.includes("#") ? "page" : undefined
                      }
                    >
                      <span>
                        {item.name}
                        {item.hint && <small>{item.hint}</small>}
                      </span>
                      <Icon kind="next" />
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {!onCoast && indexButton}
      </div>
      {onCoast && (
        <nav aria-label="California Coast" className={s.sub}>
          <div className={a.container + " " + s.row}>
            <span className={s.label}>
              <Icon kind="waves" />
              California Coast
            </span>
            <div className={s.tabs}>
              {coast.map((item) => (
                <span key={item.path}>
                  <a href={url(item)} aria-current={item.page === page ? "page" : undefined}>
                    {item.short}
                  </a>
                </span>
              ))}
            </div>
            {indexButton}
          </div>
        </nav>
      )}
    </header>
  );
}
