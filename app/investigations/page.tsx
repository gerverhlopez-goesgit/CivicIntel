import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Investigations",
  description:
    "Explore CivicIntel's proposed investigations into energy, industrial systems, clean water, supply chains, and environmental burdens—connecting economics, policy, and engineering.",
  openGraph: {
    title: "Investigations | CivicIntel",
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
  accent: string;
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
    question: "How have San Francisco's building emissions changed since 2010 and what would further reduction cost?",
    summary:
      "A historical analysis of San Francsco's building energy use, emissions, and climate policies from 2010 to 2026, combined with economic and engineering assessments of future building electrification.",
    methods: ["Historical Data Analysis", "Environmental Economics", "Engineering Assessment", "Policy Evaluation"],
    status: "Proposed",
    accent: "#D8B075",
outline: [
  "Analyze citywide emissions trends since 2010 and building-level energy performance from the earliest available reporting years.",
  "Examine policy changes, energy-efficiency trends, reporting gaps, and the effects of changing building occupancy.",
  "Model electrification scenarios using engineering assumptions, utility prices, installation costs, and financial incentives.",
  "Evaluate lifecycle costs, emissions reductions, and affordability under different policy and technology scenarios.",
],
    proposedOutput: "A historical building-energy dashboard, interactive retrofit cost model, and reproducible research brief.",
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
    methods: ["Political Economy", "Trade Analysis", "Process Engineering", "Environmental Assessment"],
    status: "Proposed",
    accent: "#C99775",
    outline: [
      "Map major stages from agricultural production through refining and distribution.",
      "Compare publicly documented energy, water, and processing requirements.",
      "Connect technical costs and impacts to trade and policy incentives.",
    ],
    proposedOutput: "An expanded production-system map and environmental-footprint research brief.",
    related: { href: "/projects/sugar-power", label: "Visit our existing Politics of Sugar investigation" },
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
    methods: ["Public Policy", "Treatment Engineering", "Infrastructure Research", "Cost Comparison"],
    status: "Proposed",
    accent: "#73BBC0",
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
    title: "The Real Cost of the Energy Transition",
    question: "How do trade policy, battery supply chains, and recycling shape clean-energy costs?",
    summary:
      "Investigate critical minerals, battery technologies, international trade, domestic processing, and recycling constraints that influence the energy transition.",
    methods: ["International Trade", "Supply Chain Analysis", "Industrial Policy", "Materials Research"],
    status: "Proposed",
    accent: "#98B59A",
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
    question: "How are industrial emissions and environmental burdens distributed across East Bay neighborhoods?",
    summary:
      "Explore reported industrial emissions, environmental indicators, public regulation, and neighborhood-level patterns—without assuming proximity proves exposure or harm.",
    methods: ["Environmental Economics", "Spatial Analysis", "Regulatory Research", "Community Impact"],
    status: "Proposed",
    accent: "#B69AA6",
    outline: [
      "Locate facilities using documented regulatory and public data.",
      "Compare reported releases with neighborhood-level environmental indicators.",
      "Distinguish emissions, ambient concentrations, exposure, and causal health evidence.",
    ],
    proposedOutput: "A geographically grounded evidence map and carefully qualified policy brief.",
  },
];

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return diagonal ? (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 19 19 5M8 5h11v11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 12h16m-7-7 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Abstract decorative motif: does not depict empirical research relationships. */
function NetworkMotif({ accent }: { accent: string }) {
  const nodes = [
    { x: 170, y: 90, r: 19 },
    { x: 42, y: 46, r: 8 },
    { x: 284, y: 39, r: 9 },
    { x: 52, y: 167, r: 9 },
    { x: 284, y: 165, r: 9 },
    { x: 183, y: 188, r: 7 },
  ];
  const lines = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 3], [2, 4], [3, 5], [4, 5]];
  return (
    <svg aria-hidden="true" viewBox="0 0 330 228" fill="none" className="w-full max-w-[340px]">
      <circle cx="170" cy="105" r="98" stroke="#57717A" strokeDasharray="3 8" opacity=".55" />
      <circle cx="170" cy="105" r="63" stroke="#78939A" opacity=".32" />
      {lines.map(([a, b], index) => (
        <line key={index} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke={index < 5 ? accent : "#7997A0"} strokeWidth="1.3" opacity={index < 5 ? ".66" : ".32"} />
      ))}
      {nodes.map((node, index) => (
        <g key={index}>
          <circle cx={node.x} cy={node.y} r={node.r + 11} fill={index === 0 ? accent : "#8AB8B2"} opacity=".12" />
          <circle cx={node.x} cy={node.y} r={node.r} fill={index === 0 ? accent : index % 2 ? "#80B6AC" : "#9DB2CD"} />
          <circle cx={node.x} cy={node.y} r={index === 0 ? 5 : 2.5} fill="#10232D" />
        </g>
      ))}
    </svg>
  );
}

function InvestigationCard({ project, featured = false }: { project: Investigation; featured?: boolean }) {
  return (
    <article
      id={project.id}
      className={`scroll-mt-28 relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E5E2DB] bg-white shadow-[0_8px_36px_rgba(16,35,45,0.035)] transition-shadow hover:shadow-[0_14px_42px_rgba(16,35,45,0.09)] ${featured ? "lg:col-span-2" : ""}`}
    >
      <div className="flex h-1.5 w-full" style={{ backgroundColor: project.accent }} aria-hidden="true" />
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <div className={featured ? "grid items-center gap-4 lg:grid-cols-[1.35fr_0.65fr]" : ""}>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#867157]">
              <span>{project.number} / Investigation</span>
              <span aria-hidden="true" className="text-[#B8B1A6]">·</span>
              <span>{project.category}</span>
            </div>
            <h2 className="mt-5 font-serif text-[clamp(1.9rem,3vw,2.8rem)] leading-[1.12] tracking-tight text-[#152B35]">
              {project.title}
            </h2>
            <p className="mt-4 text-base font-semibold leading-7 text-[#263C45]">
              {project.question}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#52656C] sm:text-base">
              {project.summary}
            </p>
          </div>
          {featured && (
            <div className="hidden justify-center rounded-xl bg-[#10232D] px-5 py-2 lg:flex">
              <NetworkMotif accent={project.accent} />
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-2">
          {project.methods.map((method) => (
            <span key={method} className="rounded-full border border-[#E5E5DF] bg-[#F7F6F2] px-3 py-1.5 text-[11px] font-medium text-[#526269]">
              {method}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#F0EEE7] px-3 py-1.5 font-semibold text-[#665641]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B48A53]" aria-hidden="true" />
            {project.status}
          </span>
          {featured && (
            <span className="font-semibold text-[#8D693E]">Suggested first pilot</span>
          )}
          <span className="text-[#738087]">{project.disciplines}</span>
        </div>
      </div>

      <details className="group border-t border-[#E8E7E1] bg-[#FCFBF8]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-sm font-semibold text-[#846039] transition hover:bg-[#F7F3E9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#A47942] sm:px-8 [&::-webkit-details-marker]:hidden">
          Preview research outline
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D4C8B5] text-lg font-normal leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
        </summary>
        <div className="border-t border-[#E9E6DF] px-6 pb-7 pt-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8B714F]">Proposed research scope</p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-[#526269]">
            {project.outline.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: project.accent }} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm leading-6 text-[#43565E]">
            <span className="font-semibold text-[#20343E]">Planned output: </span>
            {project.proposedOutput}
          </p>
          {project.related && (
            <a href={project.related.href} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#846039] underline-offset-4 transition hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A47942]">
              {project.related.label}
              <Arrow diagonal />
            </a>
          )}
        </div>
      </details>
    </article>
  );
}

export default function InvestigationsPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#142832]">
      <a href="#main-content" className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-[#142832] focus:not-sr-only">
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#10232D]/95 text-white shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8">
          <a href="/" className="flex items-center gap-3" aria-label="Civic Intelligence Lab home">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#CBA66E]/60 text-sm font-bold text-[#DDB778]">CI</span>
            <span className="text-sm font-semibold tracking-wide sm:text-base">Civic Intelligence Lab</span>
          </a>
          <nav aria-label="Investigations navigation" className="hidden items-center gap-7 md:flex">
            <a href="/" className="text-sm text-[#CFDDDF] transition hover:text-[#E7BD80]">Home</a>
            <a href="/about" className="text-sm text-[#CFDDDF] transition hover:text-[#E7BD80]">About</a>
            <a href="/investigations" aria-current="page" className="text-sm font-semibold text-[#E7BD80]">Investigations</a>
            <a href="/#projects" className="text-sm text-[#CFDDDF] transition hover:text-[#E7BD80]">Published projects</a>
          </nav>
          <details className="group relative md:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-white/25 px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BD80] [&::-webkit-details-marker]:hidden">
              Menu
              <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" /></svg>
            </summary>
            <nav aria-label="Mobile investigations navigation" className="absolute right-0 top-12 w-60 rounded-xl border border-[#3B5661] bg-[#152D38] p-2 shadow-2xl">
              {[
                { label: "Home", href: "/" },
                { label: "About", href: "/about" },
                { label: "Investigations", href: "/investigations" },
                { label: "Published projects", href: "/#projects" },
              ].map((item) => (
                <a key={item.href} href={item.href} className="block rounded-lg px-4 py-3 text-sm text-[#E4EBEA] hover:bg-white/10 hover:text-[#E7BD80]">{item.label}</a>
              ))}
            </nav>
          </details>
        </div>
      </header>

      <section id="main-content" className="relative overflow-hidden bg-[#10232D] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-12 h-72 w-72 rounded-full bg-[#8FB9AF]/10 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-[#D0A16A]/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E0B77B]">Interdisciplinary research · CivicIntel</p>
          <div className="mt-5 grid gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <div>
              <h1 className="max-w-4xl font-serif text-[clamp(3.1rem,6vw,5.4rem)] leading-[1.06] tracking-tight">
                Investigating the systems <em className="font-normal text-[#E0B77B]">behind the outcomes.</em>
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-[#C6D6D9] sm:text-lg">
                Five proposed investigations connecting public policy, economics, engineering, and communities. Each starts with a question—and a commitment to follow the evidence.
              </p>
              <a href="#investigation-cards" className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#E0B77B] px-6 py-3.5 text-sm font-semibold text-[#10232D] transition hover:bg-[#F1CB96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0B77B]">
                Explore the proposals <Arrow />
              </a>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:max-w-lg lg:max-w-none">
              <div className="rounded-xl border border-[#4C6871] bg-white/5 p-5">
                <p className="font-serif text-4xl text-[#E0B77B]">05</p>
                <p className="mt-2 text-xs uppercase tracking-[0.12em] text-[#C4D3D6]">Proposed investigations</p>
              </div>
              <div className="rounded-xl border border-[#4C6871] bg-white/5 p-5">
                <p className="font-serif text-4xl text-[#E0B77B]">02</p>
                <p className="mt-2 text-xs uppercase tracking-[0.12em] text-[#C4D3D6]">Complementary perspectives</p>
              </div>
              <div className="col-span-2 rounded-xl border border-[#4C6871] bg-white/5 px-5 py-4 text-sm leading-6 text-[#C4D3D6]">
                Economic and policy analysis <span className="text-[#E0B77B]">+</span> Engineering and technical systems
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="investigation-cards" className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 grid gap-4 lg:grid-cols-[1fr_0.65fr] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#986F3C]">Research directions</p>
              <h2 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">Five questions worth asking.</h2>
            </div>
            <p className="max-w-lg text-sm leading-7 text-[#5B6A70]">
              Select <span className="font-semibold text-[#243B45]">Preview research outline</span> on any card to see the intended scope and planned output. These are proposals; no findings are implied.
            </p>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {investigations.map((project, index) => (
              <InvestigationCard key={project.id} project={project} featured={index === 0} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#EDE9E1] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#986F3C]">How we approach research</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">Economic questions. Engineering realities. Public evidence.</h2>
          </div>
          <div className="space-y-5 text-base leading-8 text-[#53646B]">
            <p>Our proposed portfolio connects two complementary approaches: evaluating incentives, institutions, and distributional tradeoffs; and understanding the technologies, processes, and physical constraints that shape real-world outcomes.</p>
            <p>As these proposals become active projects, we intend to document data sources, methods, assumptions, uncertainty, and limitations. A research question is not a research finding.</p>
            <a href="/about" className="inline-flex items-center gap-2 font-semibold text-[#775732] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A47942]">
              Learn about CivicIntel's approach <Arrow diagonal />
            </a>
          </div>
        </div>
      </section>

      <section className="bg-[#10232D] px-5 py-16 text-white sm:px-8 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E0B77B]">Already exploring live systems?</p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Visit our existing research.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#BFD0D3]">The Politics of Sugar and The Homelessness System are separate from the five proposed investigations above.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/projects/sugar-power" className="inline-flex items-center gap-2 rounded-full bg-[#E0B77B] px-5 py-3 text-sm font-semibold text-[#10232D] transition hover:bg-[#F1CB96]">Sugar Power <Arrow diagonal /></a>
            <a href="/projects/homelessness" className="inline-flex items-center gap-2 rounded-full border border-[#66818A] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#E0B77B] hover:bg-white/10">Homelessness System <Arrow diagonal /></a>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E4E1D9] bg-[#F7F5F0] px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-sm text-[#687980]">
          <span>© {new Date().getFullYear()} Civic Intelligence Lab · Independent student-led research</span>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a className="hover:text-[#142832]" href="/">Home</a>
            <a className="hover:text-[#142832]" href="/about">About</a>
            <a className="hover:text-[#142832]" href="/#projects">Published projects</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
