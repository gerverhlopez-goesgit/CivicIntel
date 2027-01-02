import { Studio, Lead, Notes, Records } from "../components/Studio";
import s from "../components/studio.module.css";
import type { Metadata } from "next";
import { labCard } from "../brandCards";
export const metadata: Metadata = {
  title: { absolute: "About Civic Intelligence Lab" },
  description:
    "Civic Intelligence Lab is an independent, one-person research project exploring public policy through political economy and environmental economics.",
  openGraph: {
    images: [labCard],
    title: "About Civic Intelligence Lab",
    description:
      "Civic Intelligence Lab is an independent, one-person research project exploring public policy through political economy and environmental economics.",
    url: "/about",
    siteName: "Civic Intelligence Lab",
    type: "website",
  },
};

const steps = [
  [
    "Choose a place and a period",
    "At Ocean Beach, I compare surveys from the same stretch of coast. A statewide average would hide what happened beside a particular road.",
  ],
  [
    "Check how the number was measured",
    "A distance in meters covers the whole survey period. A rate in meters per year describes the average pace over that interval.",
  ],
  [
    "Trace the public decision",
    "Look up the project budget and check when the city approved each amount. A budget can change before a contractor gets paid.",
  ],
  [
    "Explain what remains uncertain",
    "Two surveys can show where the water’s edge moved. They can’t separate the effects of storms, tides and human intervention.",
  ],
] as const;

export default function AboutPage() {
  return (
    <Studio page="about">
      <Lead
        tag="About the lab"
        title="Civic Intelligence Lab"
        link="#work"
        action="Browse the research"
      >
        I use maps, public records and economic models to explain how policy choices affect
        communities.
      </Lead>
      <section className={s.section + " " + s.split} id="mission">
        <div className={s.card}>
          <div className={s.label}>The mission</div>
          <h2>Who pays for a changing coast?</h2>
          <p>
            At Ocean Beach, the answer depends on which section of shoreline you look at, which
            public works project you count and whose costs you include.
          </p>
          <p>
            I build tools that let you check those choices yourself. Start with one beach, follow
            the evidence to a public record, then decide what the numbers support.
          </p>
          <a href="/coast/shoreline?site=ocean">Try it at Ocean Beach →</a>
        </div>
        <div id="approach">
          <div className={s.label}>Research process · Ocean Beach</div>
          {steps.map(([t, d], i) => (
            <div key={t} className={s.step}>
              <span className={s.meta}>0{i + 1}</span>
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section id="team" className={s.section}>
        <div className={s.label}>About the founder</div>
        <h2>Why I started the Lab</h2>
        <p>
          I wanted people to be able to check a policy claim without reading a full technical
          report. That’s why I pair each explanation with the records behind it.
        </p>
        <p>
          I founded Civic Intelligence Lab and run it independently. I do the research, build the
          maps and models, and write the explanations. I studied Political Economy and Environmental
          Economics and Policy at UC Berkeley. The Lab is independent of the university.
        </p>
        <div className={s.pair} style={{ marginTop: 20 }}>
          <article className={s.card}>
            <div className={s.label}>Political economy</div>
            <h3>Who benefits and who pays?</h3>
            <p>
              I trace how public decisions affect households and businesses. In the sugar study, I
              look at how import rules shape prices for growers and consumers.
            </p>
          </article>
          <article className={s.card}>
            <div className={s.label}>Environmental economics and policy</div>
            <h3>How do local costs differ?</h3>
            <p>
              I use shoreline surveys, pollution estimates and public budgets to study the costs of
              environmental change and how those costs differ across communities.
            </p>
          </article>
        </div>
      </section>
      <Notes
        id="principles"
        tag="Research principles"
        title="How I check a claim"
        items={[
          [
            "Can readers verify the number?",
            <p key="source">
              I link to the public record and identify the date, unit and geographic area wherever
              the source provides them.
            </p>,
          ],
          [
            "Who gains and who pays?",
            <p key="gains">
              I look for costs that move between households, firms and public agencies. Counting the
              same payment twice can overstate the total.
            </p>,
          ],
          [
            "What changes with the assumptions?",
            <p key="model">
              I label scenarios and let readers vary inputs. I separate calculations from
              observations and avoid inferring cause from a correlation.
            </p>,
          ],
          [
            "Can someone follow it without the paper?",
            <p key="read">
              A chart should explain one comparison in familiar terms. I keep technical details and
              original records close by for anyone who wants to dig deeper.
            </p>,
          ],
        ]}
      >
        <p>Try following one number from a chart back to its source. Check the units first.</p>
      </Notes>
      <section id="work" className={s.section}>
        <h2>Explore the research</h2>
        <Records
          items={[
            {
              href: "/coast/shoreline",
              label: "California shoreline",
              note: "Compare seven sites from Humboldt to San Diego.",
            },
            {
              href: "/pollution",
              label: "Air quality",
              note: "Compare California counties and test a cleaner-air scenario.",
            },
            {
              href: "/projects/sugar-power",
              label: "The politics of sugar",
              note: "Follow import rules and production limits.",
            },
            {
              href: "/projects/sugar-power/network",
              label: "Sugar policy network",
              note: "Trace a relationship to the original filing.",
            },
            {
              href: "/projects/homelessness",
              label: "Homelessness funding",
              note: "Compare public allocations in Alameda County.",
            },
            {
              href: "/projects/homelessness/network",
              label: "Homelessness network",
              note: "Identify the agencies and service providers.",
            },
            {
              href: "/investigations",
              label: "Proposed investigations",
              note: "Review the questions and proposed methods.",
            },
          ]}
        />
      </section>
    </Studio>
  );
}
