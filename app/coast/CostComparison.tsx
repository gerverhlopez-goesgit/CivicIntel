"use client";

import { useId, useState } from "react";
import type { RefObject } from "react";
import s from "./atlas.module.css";

const inputs = ["Take-home pay", "Housing", "Transportation"];
const names = ["Place A", "Place B"];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const empty = () => ["", "", "", "", "", ""];

export default function CostComparison({
  dialog,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
}) {
  const id = useId();
  const [values, setValues] = useState(empty);
  const amounts = values.map((v) =>
    /^\d{1,9}(\.\d{1,2})?$/.test(v.trim()) ? Math.round(Number(v) * 100) : null,
  );
  const remaining = names.map((_, i) => {
    const [income, rent, transit] = amounts.slice(i * 3, i * 3 + 3);
    return income === null || rent === null || transit === null ? null : income - rent - transit;
  });
  const [a, b] = remaining;
  const valid = values.every((v, i) => v === "" || amounts[i] !== null);
  const result =
    a === null || b === null
      ? "Enter all six amounts to compare the two places."
      : a === b
        ? "Both places leave the same amount."
        : `${names[a > b ? 0 : 1]} leaves ${money.format(Math.abs(a - b) / 100)} more per month.`;
  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-labelledby={id}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div className={s.sheet}>
        <div className={s.sheetHead}>
          <span className={s.blueTag}>Urban economics · Prototype</span>
          <button
            type="button"
            aria-label="Close comparison"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </div>
        <h2 id={id}>Compare monthly costs</h2>
        <p>Enter monthly amounts in US dollars. Use zero for a cost you don’t pay.</p>
        <div className={s.inputGrid}>
          {names.map((name, i) => (
            <fieldset key={name}>
              <legend>{name}</legend>
              {inputs.map((item, k) => {
                const n = i * 3 + k;
                return (
                  <label key={item}>
                    {item}
                    <input
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="0.00"
                      maxLength={12}
                      aria-invalid={values[n] !== "" && amounts[n] === null}
                      value={values[n]}
                      onChange={(e) => {
                        const next = values.slice();
                        next[n] = e.target.value;
                        setValues(next);
                      }}
                    />
                  </label>
                );
              })}
              <span>Amount left</span>
              <strong>{remaining[i] === null ? "—" : money.format(remaining[i] / 100)}</strong>
            </fieldset>
          ))}
        </div>
        <p role="status" className={s.summary}>
          {valid
            ? result
            : "Use nonnegative amounts with up to nine digits and two decimal places. Omit commas and $."}
        </p>
        <p className={s.note}>
          We subtract housing and transportation from take-home pay. This comparison covers two
          expenses. Other costs, public services, and environmental conditions also affect welfare.
          Entries stay in this tab.
        </p>
        <div className={s.dialogActions}>
          <button type="button" className={s.ghost} onClick={() => setValues(empty())}>
            Clear amounts
          </button>
          <button type="button" className={s.primary} onClick={() => dialog.current?.close()}>
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}
