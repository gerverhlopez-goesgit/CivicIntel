import { Studio, Lead, Notes, Records, NetworkRecords } from "../../components/Studio";
import s from "../../components/studio.module.css";
import data from "./network.json";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "The Homelessness System",
  description:
    "An evidence-led investigation of homelessness funding, institutions, service providers, and public accountability in Alameda County, Oakland, and Berkeley.",
};

const allocations = [
  { label: "City of Oakland", amount: "$28.45M", exact: "$28,446,565.83", share: 100 },
  { label: "Regional Continuum of Care", amount: "$14.03M", exact: "$14,033,347.21", share: 49.3 },
  { label: "Alameda County", amount: "$13.46M", exact: "$13,463,753.50", share: 47.3 },
];

const lenses = [
  {
    number: "01",
    heading: "Follow the money",
    description:
      "Trace awards, authorized allocations, contracts, and eventually actual payments without counting the same dollars twice.",
    detail: "Funding & procurement",
  },
  {
    number: "02",
    heading: "Map the institutions",
    description:
      "Identify who plans, administers, coordinates, provides services, and oversees the homelessness response.",
    detail: "Governance & providers",
  },
  {
    number: "03",
    heading: "Document public decisions",
    description:
      "Connect public votes, oversight records, lobbying filings, and campaign finance only where a dated source supports the relationship.",
    detail: "Policy & accountability",
  },
  {
    number: "04",
    heading: "Examine the outcomes",
    description:
      "Compare reported services and housing outcomes using consistent geography, dates, denominators, and program definitions.",
    detail: "Measures & limitations",
  },
];

const organizations = [
  {
    label: "California HCD",
    type: "State funding",
    description: "Administers Homeless Housing, Assistance and Prevention (HHAP) funding rounds.",
    href: "https://www.hcd.ca.gov/funding/hhap",
  },
  {
    label: "Alameda County Health",
    type: "Local coordination",
    description: "Housing and Homelessness Services oversees Coordinated Entry and HMIS.",
    href: "https://health.alamedacountyca.gov/department/housing-homelessness-services/",
  },
  {
    label: "EveryOne Home",
    type: "Regional governance",
    description: "Continuum of Care structure and related policies for the Alameda County region.",
    href: "https://everyonehome.org/",
  },
  {
    label: "Housing Resource Centers",
    type: "Service access",
    description:
      "Directory of service-access organizations; listings do not establish grant or contract amounts.",
    href: "https://health.alamedacountyca.gov/housing-resource-center-directory/",
  },
];

const sources = [
  {
    id: "01",
    label: "California HCD — HHAP Round 5 awards",
    note: "Three distinct allocation figures; not actual expenditures",
    href: "https://www.hcd.ca.gov/sites/default/files/docs/grants-and-funding/calich/hhap-r5-awardee-list.pdf",
  },
  {
    id: "02",
    label: "Alameda County — Measure W Home Together Fund",
    note: "FY2025–26 county allocation; a separate funding source",
    href: "https://health.alamedacountyca.gov/measure-w-home-together-fund/",
  },
  {
    id: "03",
    label: "Alameda County — Housing and Homelessness Services",
    note: "Coordinated Entry, HMIS, and service coordination",
    href: "https://health.alamedacountyca.gov/department/housing-homelessness-services/",
  },
  {
    id: "04",
    label: "EveryOne Home — regional Continuum of Care",
    note: "Governance and CoC context",
    href: "https://everyonehome.org/",
  },
  {
    id: "05",
    label: "California HCD — HHAP fiscal dashboard",
    note: "Reported fiscal progress; necessary for expenditure analysis",
    href: "https://www.hcd.ca.gov/housing-open-data-tools/hhap-dashboard",
  },
  {
    id: "06",
    label: "HUD — Continuum of Care program",
    note: "Federal program authority and structure",
    href: "https://www.hud.gov/program_offices/comm_planning/coc",
  },
];

export default function HousingPage() {
  return (
    <Studio page="housing">
      <Lead
        tag="Alameda County · HHAP round 5"
        title="Who receives homelessness funding?"
        link="/projects/homelessness/network"
        action="Explore the network"
      >
        Compare three allocations from California’s Homeless Housing, Assistance and Prevention
        program. Each bar shows an award amount.
      </Lead>
      <section id="funding" className={s.section + " " + s.pair}>
        <div className={s.card}>
          <div className={s.label}>State allocations · Round 5</div>
          <h2 className={s.subhead}>How much did each receive?</h2>
          {allocations.map((x) => (
            <div className={s.allocation} key={x.label}>
              <div className={s.row}>
                <b>{x.label}</b>
                <strong>{x.amount}</strong>
              </div>
              <span className={s.bar} aria-hidden="true">
                <i style={{ width: x.share + "%" }} />
              </span>
              <span className={s.meta}>{x.exact}</span>
            </div>
          ))}
          <a href={sources[0].href}>Check the state award list ↗︎</a>
        </div>
        <div>
          <NetworkRecords
            dataset={data}
            ids={["E003", "E002", "E004"]}
            href="/projects/homelessness/network"
          />
        </div>
      </section>
      <section className={s.section + " " + s.split} id="question">
        <div>
          <div className={s.label}>County budget · FY 2025–26</div>
          <h2>What about Measure W?</h2>
          <strong className={s.metric}>$168.9 million</strong>
          <p>
            Alameda County supervisors allocated this amount to the Home Together Fund. Measure W is
            a separate county funding source. We keep it apart from the state awards above.
          </p>
          <p>
            <a href={sources[1].href}>Read the county funding record ↗︎</a>
          </p>
        </div>
        <div className={s.card}>
          <h3>What can the records tell us?</h3>
          {lenses.map((x) => (
            <details key={x.number}>
              <summary>{x.heading}</summary>
              <div>{x.description}</div>
            </details>
          ))}
        </div>
      </section>
      <section id="institutions" className={s.section}>
        <h2>Who does what?</h2>
        <Records
          items={organizations.map((o) => ({
            href: o.href,
            label: o.label + " · " + o.type,
            note: o.description,
          }))}
        />
      </section>
      <Notes
        title="How to follow the money"
        items={[
          [
            "What counts as spending?",
            <p key="spend">
              An award sets an amount. A contract can commit funds. Payment and expenditure records
              show different stages of the same money moving. Adding them together could count it
              twice.
            </p>,
          ],
          [
            "What does a connection mean?",
            <p key="edge">
              Each link has a type and a source. A provider directory shows who offers a service. It
              doesn’t establish a contract or a payment.
            </p>,
          ],
          [
            "Who is missing?",
            <p key="gap">
              The pilot covers selected public records. A missing link may reflect a gap in those
              records. We exclude individual client data and private shelter locations.
            </p>,
          ],
        ]}
      >
        <p>
          The pilot covers Oakland, Berkeley and the wider Alameda County response from 2020 to
          2026, including state and federal agencies. It cannot establish program outcomes from
          award amounts alone.
        </p>
      </Notes>
      <section id="sources" className={s.section}>
        <h2>Original records</h2>
        <Records items={sources} />
      </section>
    </Studio>
  );
}
