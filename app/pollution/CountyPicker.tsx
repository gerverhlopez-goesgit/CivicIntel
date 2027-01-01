import { useEffect, useId, useRef, useState } from "react";
import { format, type County, type Metric, type Slot } from "./atlasData";
import { Unit } from "./Unit";
import s from "./atlas.module.css";

type Props = {
  rows: County[];
  county: County;
  metric: Metric;
  slot: Slot;
  active: boolean;
  onMap: () => void;
  onPick: (name: string) => void;
};

export function CountyPicker({ rows, county, metric, slot, active, onMap, onPick }: Props) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);
  const open = query !== null;
  const term = (query ?? "").trim().toLowerCase().replace(/ county$/, "");
  const choices = rows.filter(c => c.name.toLowerCase().includes(term));
  const highlighted = choices[cursor];

  function start() {
    if (!open) {
      setQuery("");
      setCursor(Math.max(0, rows.findIndex(c => c.name === county.name)));
    }
  }
  function commit(name: string) {
    setQuery(null);
    onPick(name);
    requestAnimationFrame(() => {
      if (field.current === document.activeElement) field.current?.select();
    });
  }
  useEffect(() => {
    const menu = list.current;
    const option = menu?.children[cursor] as HTMLElement | undefined;
    if (!menu || !option) return;
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop;
    const bottom = option.offsetTop + option.offsetHeight;
    if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight;
  }, [cursor, query]);

  return (
    <div className={s.place} data-slot={slot} data-active={active}>
      <div className={s.picker}>
        <i className={s[slot]} aria-hidden="true">{slot}</i>
        <input ref={field} role="combobox" aria-label={"County " + slot} aria-expanded={open}
          aria-autocomplete="list" autoComplete="off" spellCheck={false}
          aria-controls={open ? id : undefined}
          aria-activedescendant={open && highlighted ? id + "-" + cursor : undefined}
          placeholder="Find a county" value={query ?? county.name}
          onClick={start} onFocus={start} onBlur={() => setQuery(null)}
          onChange={event => { setQuery(event.target.value); setCursor(0); }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            const key = event.key;
            if (key === "Escape" && open) {
              event.preventDefault();
              setQuery(null);
              const input = event.currentTarget;
              requestAnimationFrame(() => { if (document.activeElement === input) input.select(); });
            } else if (key === "Enter") {
              event.preventDefault();
              if (!open) start();
              else if (highlighted) commit(highlighted.name);
            } else if (key === "ArrowDown" || key === "ArrowUp") {
              event.preventDefault();
              if (!open) start();
              else if (choices.length) {
                setCursor((cursor + (key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length);
              }
            }
          }}
        />
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d={open ? "M4 13l6-6 6 6" : "M4 7l6 6 6-6"} />
        </svg>
        {open && (
          <ul ref={list} className={s.options} id={id} role="listbox" aria-label={"County " + slot + " choices"}>
            {choices.length ? choices.map((item, i) => (
              <li key={item.name} id={id + "-" + i} role="option"
                aria-selected={item.name === county.name} data-current={i === cursor}
                onMouseDown={event => event.preventDefault()}
                onClick={() => { commit(item.name); field.current?.blur(); }}>
                {item.name}
              </li>
            )) : <li role="option" aria-disabled="true" aria-selected="false">No match. Try a shorter name.</li>}
          </ul>
        )}
      </div>
      <div className={s.reading}>
        <strong>{format(county[metric],metric)}</strong>{" "}
        <small><Unit metric={metric}/></small>
      </div>
      <button className={s.useMap} aria-pressed={active} aria-label={"Pick county " + slot + " on map"} onClick={onMap}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <circle cx="10" cy="10" r="8" />
          {active && <path d="M6 10l2.6 2.6 5.4-5.4" strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        Pick {slot} on map
      </button>
    </div>
  );
}
