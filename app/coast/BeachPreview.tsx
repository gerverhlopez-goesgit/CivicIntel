import { sites, total, unit, source } from "./shoreline/sites";
import { info, Icon } from "./shoreline/AtlasView";
import { Arrow } from "./Graphics";
import s from "./preview.module.css";

export default function BeachPreview({ i, set }: { i: number; set: (n: number) => void }) {
  const t = sites[i];
  const position = [i + 1, sites.length].map((n) => String(n).padStart(2, "0")).join(" / ");
  const photo = info(t);
  const href = "/coast/shoreline?site=" + t.slug;
  return (
    <figure className={s.preview} aria-label="Shoreline field photographs">
      <div className={s.frame}>
        <a href={href} aria-label={"Explore " + t.name} className={s.image}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={t.slug}
            src={photo.photo}
            alt={photo.caption}
            style={{ objectPosition: "50% " + photo.position + "%" }}
            fetchPriority="high"
          />
        </a>
        <div className={s.controls}>
          <button
            type="button"
            onClick={() => set((i + sites.length - 1) % sites.length)}
            aria-label="Previous beach"
          >
            <Icon name="back" />
          </button>
          <span role="status" aria-label={`Beach ${i + 1} of ${sites.length}`}>
            {position}
          </span>
          <button type="button" onClick={() => set((i + 1) % sites.length)} aria-label="Next beach">
            <Icon name="forward" />
          </button>
        </div>
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <div className={s.row}>
          <div>
            <span className={s.place}>
              {t.county}
              {t.slug === "ocean" ? "" : " County"}
            </span>
            <a href={href} className={s.name}>
              {t.name}
              <Arrow />
            </a>
          </div>
          <div className={s.reading}>
            <strong data-retreat={t.local < 0}>
              {Math.abs(t.local).toFixed(1)} {unit(t)} {t.local < 0 ? "inland" : "seaward"}
            </strong>
            <a className={s.survey} href={source(t)}>
              USGS · {t.early} to {t.late}
              <Arrow up />
            </a>
          </div>
        </div>
        <p className={s.caption}>
          {total(t) ? "Eight-year total" : "Annual rate"} at one site · Photo by{" "}
          <a href={photo.url}>
            {photo.author}, <time dateTime={String(photo.year)}>{photo.year}</time>
            {"\u00a0"}
            <Arrow up />
          </a>{" "}
          · {photo.rights ? <a href={photo.rights}>{photo.license}</a> : photo.license} · Cropped
        </p>
      </figcaption>
    </figure>
  );
}
