/**
 * CivicIntel — Emerging Investigations homepage section.
 * A preview of proposed research directions; no research findings are claimed.
 * Drop into app/components and render it from app/page.tsx.
 * Server component: no client directive or additional packages required.
 */

const previews = [
  {
    id: "cost-of-going-green",
    category: "Energy & Buildings",
    title: "The Cost of Going Green",
    question: "How have San Francisco's building emissions changed since 2010 and what would further reduction cost?",
    icon: "buildings",
    accent: "#E0B77B",
  },
  {
    id: "price-of-clean-water",
    category: "Water & Infrastructure",
    title: "The Price of Clean Water",
    question: "Who pays to remove persistent chemicals from drinking water?",
    icon: "water",
    accent: "#8CC9CE",
  },
  {
    id: "who-bears-the-burden",
    category: "Environment & Communities",
    title: "Who Bears the Burden?",
    question: "How are industrial emissions and environmental burdens distributed across East Bay neighborhoods?",
    icon: "industry",
    accent: "#D9AB9D",
  },
] as const;

type PreviewIcon = (typeof previews)[number]["icon"];

function Icon({ name }: { name: PreviewIcon }) {
  const shared = {
    "aria-hidden": true as const,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-6 w-6",
  };

  if (name === "buildings") {
    return (
      <svg {...shared}>
        <path d="M3 21V9l7-4v16M10 11l5-3v13M15 13l6-3v11M1 21h22" />
        <path d="M6 11h.01M6 15h.01M6 19h.01M12 13h.01M12 17h.01M18 15h.01M18 19h.01" />
      </svg>
    );
  }
  if (name === "water") {
    return (
      <svg {...shared}>
        <path d="M12 3c-3.7 5-7 8.2-7 12a7 7 0 0 0 14 0c0-3.8-3.3-7-7-12Z" />
        <path d="M9 16a3 3 0 0 0 3 3" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <path d="M3 21V11l6 3V9l6 4V5h5v16H3Z" />
      <path d="M6 18h.01M10 18h.01M14 18h.01M18 10h.01M18 14h.01" />
    </svg>
  );
}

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

export default function EmergingInvestigations() {
  return (
    <section
      id="emerging-investigations"
      aria-labelledby="emerging-investigations-heading"
      className="scroll-mt-24 bg-[#F7F5F0] px-5 py-8 sm:px-8 sm:py-12"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] bg-[#10232D] px-6 py-10 text-white shadow-[0_16px_50px_rgba(16,35,45,0.12)] sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute -left-36 -top-44 h-96 w-96 rounded-full bg-[#75B4AA]/10 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 bottom-0 h-96 w-96 rounded-full bg-[#D4AB72]/10 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div className="lg:pt-3">
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#E0B77B]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#E0B77B]" />
              Emerging investigations
            </p>
            <h2
              id="emerging-investigations-heading"
              className="mt-5 max-w-lg font-serif text-3xl leading-[1.13] tracking-tight sm:text-4xl xl:text-[2.8rem]"
            >
              Where economics, policy, and <em className="font-normal text-[#E0B77B]">engineering meet.</em>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-7 text-[#C4D4D7] sm:text-base sm:leading-8">
              Five proposed research directions examining the economic, environmental, and technical systems shaping communities. Explore the questions we hope to investigate next.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="/investigations"
                className="inline-flex items-center gap-2 rounded-full bg-[#E0B77B] px-5 py-3 text-sm font-semibold text-[#10232D] transition hover:bg-[#F0CB90] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0B77B]"
              >
                Explore all investigations
                <Arrow diagonal />
              </a>
            </div>
            <p className="mt-5 text-xs leading-6 text-[#A8BEC2]">
              Proposed research topics — not completed findings.
            </p>
          </div>

          <div className="space-y-3" aria-label="Highlighted proposed investigations">
            {previews.map((project) => (
              <a
                key={project.id}
                href={`/investigations#${project.id}`}
                className="group flex items-start gap-4 rounded-xl border border-[#47616B]/65 bg-[#1A3540] p-4 transition hover:border-[#DDB77D]/75 hover:bg-[#244450] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B77B] sm:items-center sm:p-5"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#56717B]/50 bg-[#294752]"
                  style={{ color: project.accent }}
                >
                  <Icon name={project.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E0B77B]">
                    {project.category}
                  </span>
                  <span className="mt-1.5 block text-base font-semibold leading-snug text-white sm:text-lg">
                    {project.title}
                  </span>
                  <span className="mt-1 block text-xs leading-6 text-[#C4D4D7] sm:text-sm">
                    {project.question}
                  </span>
                </span>
                <span aria-hidden="true" className="mt-3 hidden shrink-0 text-[#E0B77B] transition group-hover:translate-x-1 sm:block">
                  <Arrow />
                </span>
              </a>
            ))}
            <p className="px-1 pt-2 text-xs leading-6 text-[#AFC4C7]">
              Also proposed: <span className="text-[#E2E9E8]">The Hidden Footprint of Sugar</span> and <span className="text-[#E2E9E8]">The Real Cost of the Energy Transition.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
