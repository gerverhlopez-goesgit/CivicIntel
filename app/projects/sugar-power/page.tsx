import { Studio, Lead, Notes, Records, NetworkRecords } from "../../components/Studio";
import s from "../../components/studio.module.css";
import data from "./network.json";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "The Politics of Sugar",
  description:
    "A Civic Intelligence Lab research project exploring the history, economic impacts, and political networks behind U.S. sugar protections.",
};

const questions = [
  {
    number: "01",
    heading: "Who is involved?",
    text: "Identify the public agencies, industry organizations, trade interests, and political institutions connected to U.S. sugar policy.",
  },
  {
    number: "02",
    heading: "How did it develop?",
    text: "Trace key legislation, trade agreements, and the arguments used to justify or challenge protection.",
  },
  {
    number: "03",
    heading: "Who benefits and who pays?",
    text: "Study how the economic effects are distributed among growers, processors, manufacturers, and consumers.",
  },
];

const milestones = [
  {
    year: "1981",
    title: "Foundation of the modern program",
    text: "The Agriculture and Food Act established the structure underlying today's U.S. sugar program.",
  },
  {
    year: "2014",
    title: "U.S.–Mexico sugar agreements",
    text: "Trade arrangements introduced minimum prices and quantity limits on Mexican sugar shipped to the United States.",
  },
  {
    year: "2018",
    title: "Farm Bill reauthorization",
    text: "Congress continued the program, with the policy remaining part of federal agricultural law.",
  },
  {
    year: "2023",
    title: "Independent economic assessment",
    text: "The Government Accountability Office reviewed producer benefits, consumer costs, and the operation of import restrictions.",
  },
];

const sources = [
  {
    name: "USDA Economic Research Service",
    topic: "Sugar policy and program rules",
    url: "https://www.ers.usda.gov/topics/crops/sugar-and-sweeteners/policy",
  },
  {
    name: "Government Accountability Office",
    topic: "Independent sugar program assessment (2023)",
    url: "https://www.gao.gov/products/gao-24-106144",
  },
  {
    name: "Federal Election Commission",
    topic: "Disclosed federal campaign finance data",
    url: "https://www.fec.gov/data/",
  },
  {
    name: "Lobbying Disclosure Act Database",
    topic: "Federal lobbying filings",
    url: "https://lda.gov/",
  },
];

export default function SugarPowerPage() {
  return (
    <Studio page="sugar">
      <Lead
        tag="U.S. sugar policy · GAO 2023"
        title="Who pays for sugar protections?"
        link="/projects/sugar-power/network"
        action="Explore the network"
      >
        Follow the rules that limit sugar imports and domestic sales, then see how they affect
        producers and buyers.
      </Lead>
      <section id="impact" className={s.section + " " + s.pair}>
        <article className={s.card}>
          <div className={s.label}>Net economic cost · United States</div>
          <strong className={s.metric}>≈ $1 billion / year</strong>
          <p>
            The U.S. Government Accountability Office reviewed estimates of what buyers paid above
            the market price and how much producers gained. The difference is the estimated net cost
            to the economy.
          </p>
          <p>
            The estimate comes from research reviewed in 2023. It doesn’t measure this year’s
            spending.
          </p>
          <a href={sources[1].url}>Read the GAO assessment ↗︎</a>
        </article>
        <div id="network">
          <NetworkRecords
            dataset={data}
            ids={["e003", "e004", "e005"]}
            href="/projects/sugar-power/network"
          />
        </div>
      </section>
      <section id="history" className={s.section + " " + s.split}>
        <div>
          <div className={s.label}>Policy timeline</div>
          <h2>How did the rules change?</h2>
          <p>
            Congress sets the program’s terms. Federal agencies decide how much sugar can enter the
            market under those rules.
          </p>
        </div>
        <div className={s.card}>
          {milestones.map((m) => (
            <div key={m.year} className={s.step}>
              <span className={s.meta}>{m.year}</span>
              <div>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section id="behavior" className={s.section + " " + s.card}>
        <div className={s.split}>
          <div>
            <div className={s.label}>Consumer behavior · Working paper</div>
            <h2>Does checkout design matter?</h2>
            <strong className={s.metric}>17% relative decline</strong>
            <p>
              in the share of sales from single-serving candy after stores introduced self-checkout.
            </p>
          </div>
          <div>
            <h3>Temptation &amp; Limited Attention</h3>
            <p>
              Cardinali and colleagues used supermarket transactions from 2008–2011. They found that
              shoppers bought less candy on impulse after self-checkout arrived. This finding
              concerns the checkout experience, a separate question from the effects of sugar
              policy.
            </p>
            <p className={s.meta}>April 2026 · Working paper · Not peer reviewed</p>
            <p>
              <a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6809309">
                Read the paper ↗︎
              </a>
            </p>
          </div>
        </div>
      </section>
      <div id="research">
        <Notes
          title="How to read the network"
          items={questions.map((q) => [q.heading, <p key={q.number}>{q.text}</p>])}
        >
          <p>
            Each line represents a record. A lobbying disclosure documents an activity. It can’t
            tell us whether that activity changed a vote.
          </p>
        </Notes>
      </div>
      <section className={s.section} id="sources">
        <h2>Original records</h2>
        <Records items={sources.map((x) => ({ href: x.url, label: x.name, note: x.topic }))} />
      </section>
    </Studio>
  );
}
