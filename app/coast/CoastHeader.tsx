"use client";

import { useEffect, useRef } from "react";
import { Mark } from "./Graphics";
import a from "./atlas.module.css";
import s from "./coastHeader.module.css";

const labSections = {
  about: [
    ["Mission", "#mission"],
    ["Team", "#team"],
    ["Research process", "#approach"],
    ["Principles", "#principles"],
    ["Projects", "#work"],
  ],
  investigations: [
    ["Research questions", "#investigation-cards"],
    ["Published projects", "/#research"],
  ],
  sugar: [
    ["Network", "#network"],
    ["Policy timeline", "#history"],
    ["Economic costs", "#impact"],
    ["Sources", "#methods"],
    ["Consumer behavior", "#behavior"],
  ],
  housing: [
    ["Funding", "#funding"],
    ["Institutions", "#institutions"],
    ["Methods", "#methods"],
    ["Sources", "#sources"],
  ],
  air: [
    ["County map", "#map"],
    ["Methods", "#methods"],
  ],
  economics: [
    ["Calculator", "#calculator"],
    ["Methods", "#methods"],
  ],
  sugarNet: [
    ["Network controls", "#graph"],
    ["Reading the data", "#guide"],
  ],
  housingNet: [
    ["Network controls", "#graph"],
    ["Reading the data", "#guide"],
  ],
} as const;
export type LabPage = keyof typeof labSections;

const sections = {
  ...labSections,
  home: [
    ["Project costs", "#costs"],
    ["Sea level scenarios", "#sea-level"],
    ["Who pays?", "#coastal-costs"],
    ["Air quality", "#atlas"],
  ],
  coast: [
    ["Ocean Beach", "#ocean-beach"],
    ["Project costs", "#costs"],
    ["Sea level scenarios", "#sea-level"],
    ["Sources", "#sources"],
    ["Air quality map", "#atlas"],
  ],
  shoreline: [
    ["Compare all seven beaches", "#compare"],
    ["Local economics", "#cost"],
    ["Methods", "#methods"],
  ],
  satellite: [
    ["Image comparison", "#compare"],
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

type Props = {
  page: keyof typeof sections;
  standalone: boolean;
  cameraSite?: string;
};

export default function CoastHeader({ page, standalone, cameraSite }: Props) {
  const menu = useRef<HTMLDetailsElement>(null);
  const prefix = standalone ? "https://civicintel.world" : "";
  const home = page === "home" ? "" : prefix + "/";
  const study = page === "coast" ? "" : home;
  const inLab = Object.hasOwn(labSections, page);
  const lab = [
    ["air", "Air quality", "/pollution"],
    ["economics", "Pollution economics", "/pollution/economics"],
    ["sugar", "Sugar policy", "/projects/sugar-power"],
    ["housing", "Homelessness", "/projects/homelessness"],
    ["investigations", "Investigations", "/investigations"],
    ["about", "About", "/about"],
  ];
  const links = inLab
    ? [["coast", "Coast", "/coast"], ["research", "Research", "/#research"], ...lab.slice(-2)]
    : [
        ["surveys", "Surveys", prefix + "/coast/surveys"],
        ["satellite", "Satellite", prefix + "/coast/satellite"],
        [
          "cameras",
          "Coastal cameras",
          prefix + "/coast/cameras" + (cameraSite ? "?site=" + encodeURIComponent(cameraSite) : ""),
        ],
        ["research", "Research", study + "#research"],
      ];
  useEffect(() => {
    const closeOutside = (event: Event) => {
      const el = menu.current;
      if (el?.open && event.target instanceof Node && !el.contains(event.target)) el.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);
  function items() {
    return links.map(([id, label, href]) => (
      <a key={id} className={a.under} href={href} aria-current={page === id ? "page" : undefined}>
        {label}
      </a>
    ));
  }
  return (
    <header className={a.header}>
      <div className={a.container + " " + s.inner}>
        <a
          href={home || "#top"}
          className={a.brand + " " + s.brand}
          aria-label="Civic Intelligence Lab home"
        >
          <Mark />
          <span className={s.full}>Civic Intelligence Lab</span>
          <span className={s.short}>CivicIntel</span>
        </a>
        <nav className={s.links} aria-label="Main">
          <a
            className={s.mapLink}
            aria-current={page === "shoreline" ? "page" : undefined}
            href={page === "shoreline" ? "#explore" : prefix + "/coast/shoreline"}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 4 7 2 13 4 18 2V16L13 18 7 16 2 18Z M7 2V16 M13 4V18" />
            </svg>
            Shoreline map
          </a>
          <div className={s.wide}>{items()}</div>
          <details
            className={s.menu}
            ref={menu}
            onKeyDown={(e) => {
              if (e.key === "Escape" && e.currentTarget.open) {
                e.currentTarget.open = false;
                e.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary>
              <span className={s.more}>
                More
                <svg aria-hidden="true" width="13" height="12" viewBox="0 0 14 12">
                  <path d="m2 4 5 5 5-5" stroke="currentColor" strokeWidth="1.6" fill="none" />
                </svg>
              </span>
              <span className={s.hamburger}>
                <span className={a.sr}>Menu</span>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path d="M2 5h18M2 11h18M2 17h18" />
                </svg>
              </span>
            </summary>
            <div
              className={s.popover}
              onClick={(e) => {
                if (e.target instanceof Element && e.target.closest("a") && menu.current)
                  menu.current.open = false;
              }}
            >
              <div className={s.smallLinks}>{items()}</div>
              <div className={s.label}>On this page</div>
              {sections[page].map(([label, href]) => (
                <a key={href} href={href}>
                  {label}
                </a>
              ))}
              <div className={s.label}>Explore the lab</div>
              {(inLab ? lab.slice(0, 4) : [["coast", "Ocean Beach study", "/coast"], ...lab]).map(
                ([id, label, path]) => (
                  <a key={id} href={prefix + path} aria-current={id === page ? "page" : undefined}>
                    {label}
                  </a>
                ),
              )}
              {page !== "home" && (
                <a className={s.home} href={home + "#coastal-costs"}>
                  Who pays?
                </a>
              )}
            </div>
          </details>
        </nav>
      </div>
    </header>
  );
}
