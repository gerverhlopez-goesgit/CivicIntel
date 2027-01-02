import { Arrow } from "./Graphics";
import s from "./shadowLink.module.css";

export default function ShadowLink({ featured = false }: { featured?: boolean }) {
  return (
    <a
      className={featured ? `${s.entry} ${s.featured}` : s.entry}
      href="/coast/shadow-shoreline"
    >
      <span className={s.aerial} aria-hidden="true" />
      <span className={s.copy}>
        {featured && <span className={s.eyebrow}>Interactive model · 4 scenarios</span>}
        <strong>The Shadow Shoreline</strong>
        <span className={s.summary}>
          Compare four ways to protect the Lake Merced Tunnel at Ocean Beach.
        </span>
      </span>
      <span className={s.action}>
        Explore the model <Arrow />
      </span>
    </a>
  );
}
