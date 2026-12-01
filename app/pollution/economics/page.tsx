import type { Metadata } from "next";
import PollutionEconomicsLab from "../../components/PollutionEconomicsLab";

export const metadata: Metadata = {
  title: "California Pollution Economics Lab",
  description:
    "Explore transparent hypothetical PM2.5 health-benefit scenarios using California environmental indicators, epidemiological assumptions, and economic valuation inputs. A research demonstration, not an official pollution-cost estimate.",
};

export default function PollutionEconomicsPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#142832]">
      <header className="border-b border-[#3A5360] bg-[#10232D] text-white">
        <nav aria-label="Page navigation" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <a href="/" className="flex items-center gap-3 text-sm font-semibold tracking-wide sm:text-base">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDB77D]/70 text-sm font-bold text-[#DDB77D]">CI</span>
            Civic Intelligence Lab
          </a>
          <div className="flex flex-wrap items-center gap-5 text-sm text-[#CFDBDC]">
            <a href="/" className="hover:text-[#E0B77B]">Home</a>
            <a href="/pollution" className="hover:text-[#E0B77B]">Pollution map</a>
            <a href="/investigations" className="hover:text-[#E0B77B]">Investigations</a>
          </div>
        </nav>
      </header>

      <section className="bg-[#10232D] px-5 pb-16 pt-14 text-white sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.23em] text-[#E0B77B]">CivicIntel · Environmental Economics · Research Prototype</p>
          <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-tight tracking-tight sm:text-6xl">
            Putting a value on <em className="font-normal text-[#E0B77B]">cleaner air.</em>
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-[#C6D6D9] sm:text-lg">
            A transparent modeling workbench for California. Start with documented PM2.5 indicators, state a hypothetical improvement, then examine the additional epidemiological and economic evidence needed for a credible valuation.
          </p>
          <div className="mt-7 flex flex-wrap gap-2 text-xs text-[#B9CDD0]">
            <span className="rounded-full border border-[#57727C] px-3 py-2">County-level exploratory inputs</span>
            <span className="rounded-full border border-[#57727C] px-3 py-2">No published dollar estimates</span>
            <span className="rounded-full border border-[#57727C] px-3 py-2">2022–2024 PM2.5 baseline</span>
          </div>
        </div>
      </section>
      <section className="relative z-10 -mt-8 px-3 pb-16 sm:px-8">
        <div className="mx-auto max-w-7xl"><PollutionEconomicsLab /></div>
      </section>
      <footer className="bg-[#10232D] px-5 py-8 text-xs text-[#9AB4B9] sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3">
          <span>© 2026 Civic Intelligence Lab</span>
          <a className="hover:text-[#E0B77B]" href="/pollution">← Return to the Pollution Explorer</a>
        </div>
      </footer>
    </main>
  );
}
