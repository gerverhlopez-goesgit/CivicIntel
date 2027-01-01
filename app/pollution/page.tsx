import type { Metadata } from "next";
import CoastHeader from "../coast/CoastHeader";
import base from "../coast/atlas.module.css";
import Atlas from "./Atlas";
import s from "./atlas.module.css";

export const metadata: Metadata = {
  title: "California Pollution Atlas",
  description: "Compare fine particle levels and pollution burden across all 58 California counties. Explore cities and neighborhood-scale census tracts using CalEnviroScreen 5.0 and 2020 Census data.",
};

export default function PollutionPage() {
  return (
    <div id="top" className={base.page + " " + s.atlas}>
      <a className={base.skip} href="#main-content">Skip to content</a>
      <CoastHeader page="air" standalone={false} />
      <main id="main-content" className={base.container}>
        <Atlas />
      </main>
    </div>
  );
}
