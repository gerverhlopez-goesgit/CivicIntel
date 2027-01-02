import { Studio, Lead, Records } from "../components/Studio";
import s from "../components/studio.module.css";
import type { Metadata } from "next";
import { labCard } from "../brandCards";
export const metadata: Metadata = {
  title: "Investigations",
  description:
    "Explore Civic Intelligence Lab's proposed investigations into energy, industrial systems, clean water, supply chains, and environmental burdens—connecting economics, policy, and engineering.",
  openGraph: {
    images: [labCard],
    title: "Investigations | Civic Intelligence Lab",
    description:
      "Five interdisciplinary research directions at the intersection of economics, public policy, engineering, and communities.",
    url: "/investigations",
    siteName: "Civic Intelligence Lab",
    type: "website",
  },
};

type Investigation = {
  id: string;
  number: string;
  category: string;
  disciplines: string;
  title: string;
  question: string;
  summary: string;
  methods: string[];
  status: "Proposed";

  outline: string[];
  proposedOutput: string;
  related?: { href: string; label: string };
};

const investigations: Investigation[] = [
  {
    id: "cost-of-going-green",
    number: "01",
    category: "Energy & Buildings",
    disciplines: "Economics + Engineering",
    title: "The Cost of Going Green",
    question:
      "How have San Francisco's building emissions changed since 2010 and what would further reduction cost?",
    summary:
      "A historical analysis of San Francisco's building energy use, emissions, and climate policies from 2010 to 2026, combined with economic and engineering assessments of future building electrification.",
    methods: [
      "Historical Data Analysis",
      "Environmental Economics",
      "Engineering Assessment",
      "Policy Evaluation",
    ],
    status: "Proposed",

    outline: [
      "Analyze citywide emissions trends since 2010 and building-level energy performance from the earliest available reporting years.",
      "Examine policy changes, energy-efficiency trends, reporting gaps, and the effects of changing building occupancy.",
      "Model electrification scenarios using engineering assumptions, utility prices, installation costs, and financial incentives.",
      "Evaluate lifecycle costs, emissions reductions, and affordability under different policy and technology scenarios.",
    ],
    proposedOutput:
      "A historical building-energy dashboard, interactive retrofit cost model, and reproducible research brief.",
  },
  {
    id: "hidden-footprint-of-sugar",
    number: "02",
    category: "Food, Industry & Trade",
    disciplines: "Political Economy + Industrial Processes",
    title: "The Hidden Footprint of Sugar",
    question: "What does producing and distributing sugar cost beyond its market price?",
    summary:
      "Build on The Politics of Sugar by studying refining, energy and water use, industrial processes, trade policy, and the broader environmental implications of production.",
    methods: [
      "Political Economy",
      "Trade Analysis",
      "Process Engineering",
      "Environmental Assessment",
    ],
    status: "Proposed",

    outline: [
      "Map major stages from agricultural production through refining and distribution.",
      "Compare publicly documented energy, water, and processing requirements.",
      "Connect technical costs and impacts to trade and policy incentives.",
    ],
    proposedOutput: "An expanded production-system map and environmental-footprint research brief.",
    related: {
      href: "/projects/sugar-power",
      label: "Visit our existing Politics of Sugar investigation",
    },
  },
  {
    id: "price-of-clean-water",
    number: "03",
    category: "Water & Infrastructure",
    disciplines: "Public Finance + Chemical Engineering",
    title: "The Price of Clean Water",
    question: "Who pays to remove persistent chemicals from drinking water?",
    summary:
      "Compare PFAS treatment technologies, their operating requirements, utility financing, and the affordability of cleaner drinking water across communities.",
    methods: [
      "Public Policy",
      "Treatment Engineering",
      "Infrastructure Research",
      "Cost Comparison",
    ],
    status: "Proposed",

    outline: [
      "Assess public PFAS monitoring records and their limitations.",
      "Compare activated carbon, ion exchange, and reverse osmosis scenarios.",
      "Examine capital and operating costs alongside utility financing and affordability.",
    ],
    proposedOutput: "A treatment comparison, explanatory map, and public-finance analysis.",
  },
  {
    id: "real-cost-of-energy-transition",
    number: "04",
    category: "Supply Chains & Industrial Policy",
    disciplines: "International Trade + Materials Engineering",
    title: "The Cost of the Energy Transition",
    question: "How do trade policy, battery supply chains, and recycling shape clean-energy costs?",
    summary:
      "Investigate critical minerals, battery technologies, international trade, domestic processing, and recycling constraints that influence the energy transition.",
    methods: [
      "International Trade",
      "Supply Chain Analysis",
      "Industrial Policy",
      "Materials Research",
    ],
    status: "Proposed",

    outline: [
      "Trace selected battery materials through extraction, processing, and manufacturing.",
      "Review trade concentration and policy exposure at each stage.",
      "Evaluate technical limits and opportunities for substitution and recycling.",
    ],
    proposedOutput: "A source-linked material-flow network and technical-economic research brief.",
  },
  {
    id: "who-bears-the-burden",
    number: "05",
    category: "Environmental Risk & Communities",
    disciplines: "Environmental Economics + Spatial Analysis",
    title: "Who Bears the Burden?",
    question:
      "How are industrial emissions and environmental burdens distributed across East Bay neighborhoods?",
    summary:
      "Explore reported industrial emissions, environmental indicators, public regulation, and neighborhood-level patterns—without assuming proximity proves exposure or harm.",
    methods: [
      "Environmental Economics",
      "Spatial Analysis",
      "Regulatory Research",
      "Community Impact",
    ],
    status: "Proposed",

    outline: [
      "Locate facilities using documented regulatory and public data.",
      "Compare reported releases with neighborhood-level environmental indicators.",
      "Distinguish emissions, ambient concentrations, exposure, and causal health evidence.",
    ],
    proposedOutput: "A geographically grounded evidence map and carefully qualified policy brief.",
  },
];

export default function InvestigationsPage() {
  return (
    <Studio page="investigations">
      <Lead
        tag="Research plans · 05 proposals"
        title="What should we investigate next?"
        link="/#research"
        action="See published work"
      >
        These five questions outline work we’re considering. Open a research plan to see what
        evidence we would need.
      </Lead>
      <section id="investigation-cards" aria-label="Proposed investigations">
        {investigations.map((item) => (
          <article key={item.id} id={item.id} className={s.plan}>
            <div>
              <div className={s.label}>
                {item.number} / {item.category}
              </div>
              <h2>
                <a href={"#" + item.id}>{item.title}</a>
              </h2>
              <p className={s.meta}>{item.disciplines}</p>
            </div>
            <div>
              <strong>{item.question}</strong>
              <p>{item.summary}</p>
              <details>
                <summary>Research plan</summary>
                <div>
                  <ol>
                    {item.outline.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ol>
                  <p>
                    <strong>Methods</strong> · {item.methods.join(" · ")}
                  </p>
                  <p>
                    <strong>Proposed output</strong> · {item.proposedOutput}
                  </p>
                  {item.related && <a href={item.related.href}>{item.related.label} →</a>}
                </div>
              </details>
            </div>
          </article>
        ))}
      </section>
      <section className={s.section}>
        <h2>Related projects</h2>
        <Records
          items={[
            {
              href: "/projects/sugar-power",
              label: "The politics of sugar",
              note: "Trade policy and production limits",
            },
            {
              href: "/projects/homelessness",
              label: "Homelessness funding",
              note: "Public grants and service providers",
            },
            { href: "/about#approach", label: "How we work", note: "An example from Ocean Beach" },
          ]}
        />
      </section>
    </Studio>
  );
}
