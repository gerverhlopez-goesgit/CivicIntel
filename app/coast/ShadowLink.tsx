import { Arrow } from "./Graphics";
import s from "./shadowLink.module.css";

export default function ShadowLink() {
  return (
    <a className={s.entry} href="/coast/shadow-shoreline">
      <span className={s.aerial} aria-hidden="true" />
      <span className={s.copy}>
        <strong>The Shadow Shoreline</strong>
        <span>Compare four ways to protect the Lake Merced Tunnel at Ocean Beach.</span>
      </span>
      <span className={s.action}>
        Explore the model <Arrow />
      </span>
    </a>
  );
}
