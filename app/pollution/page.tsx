import type { Metadata } from "next";
import CaliforniaPollutionMap from "../components/CaliforniaPollutionMap";

export const metadata: Metadata = {
  title: "California Pollution Explorer",
  description:
    "Explore California county-level PM2.5 and environmental burden using CalEnviroScreen 5.0. A CivicIntel data exploration—not live monitoring or modeled pollution costs.",
};

export default function PollutionPage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#142832]">
      <header className="border-b border-[#3A5360] bg-[#10232D] text-white">
        <nav aria-label="Page navigation" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <a href="/" className="flex items-center gap-3 text-sm font-semibold tracking-wide sm:text-base">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDB77D]/70 text-sm font-bold text-[#DDB77D]">CI</span>
            Civic Intelligence Lab
          </a>
          <div className="flex items-center gap-5 text-sm text-[#CFDBDC]">
            <a href="/" className="hover:text-[#E0B77B]">Home</a>
            <a href="/investigations" className="hover:text-[#E0B77B]">Investigations</a>
            <a href="/about" className="hover:text-[#E0B77B]">About</a>
          </div>
        </nav>
      </header>

      <section className="bg-[#10232D] px-5 pb-14 pt-14 text-white sm:px-8 sm:pb-16 sm:pt-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E0B77B]">CivicIntel · Environmental Economics · Spatial Analysis</p>
          <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-[1.1] tracking-tight sm:text-6xl">
            The Cost of <em className="font-normal text-[#E0B77B]">Pollution.</em>
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-[#C6D6D9] sm:text-lg">
            Where are fine-particle concentrations and pollution burdens higher across California? Explore the evidence county by county—then learn what we still need to estimate the economic benefits of cleaner air.
          </p>
<a
  href="/pollution/economics"
  className="mt-6 inline-flex items-center rounded-full bg-[#E0B77B] px-5 py-3 text-sm font-semibold text-[#10232D] transition hover:bg-[#F1CB96]"
>
  Explore the Economic Modeling Lab →
</a>
          <div className="mt-8 flex flex-wrap gap-2 text-xs font-medium text-[#B3CAD0]">
            {['California · 58 counties', 'CalEnviroScreen 5.0', '2022–2024 estimates', 'Exploratory research'].map((label) =>
              <span key={label} className="rounded-full border border-[#57727C] px-3 py-2">{label}</span>
            )}
          </div>
        </div>
      </section>

      <section className="relative z-10 -mt-8 px-3 pb-16 sm:px-8">
        <div className="mx-auto max-w-7xl"><CaliforniaPollutionMap /></div>
      </section>

      <section className="border-t border-[#D7DFD9] px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#936D3C]">Why the distinction matters</p>
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl">Pollution exposure is not the same as economic cost.</h2>
            <p className="mt-5 leading-8 text-[#52646B]">The map reports indicators derived from official California environmental data. Estimating monetary health effects requires an additional model, including a specific emissions-reduction scenario, affected populations, exposure changes, health functions, and valuation assumptions.</p>
          </div>
          <div className="space-y-4">
            {[{number:'01', heading:'Observe',body:'Compare estimated PM2.5 concentrations for 2022-2024 and CalEnviroScreen environmental burden indicators across California counties.'},{number:'02',heading:'Investigate',body:'Study disparities within counties and connect patterns to documented environmental and institutional systems.'},{number:'03',heading:'Value',body:'Explore hypothetical economic scenarios and develop evidence-based estimates of potential health benefits from cleaner air.'}].map((item) =>
              <div key={item.number} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-[#CFD9D3] pb-4"><span className="font-serif text-2xl text-[#A17B4D]">{item.number}</span><div><h3 className="font-semibold">{item.heading}</h3><p className="mt-1 text-sm leading-6 text-[#52646B]">{item.body}</p></div></div>
            )}
          </div>
        </div>
      </section>
      <footer className="bg-[#10232D] px-5 py-8 text-xs text-[#9AB4B9] sm:px-8"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3"><span>© 2026 Civic Intelligence Lab</span><a className="hover:text-[#E0B77B]" href="/">Back to CivicIntel →</a></div></footer>
    </main>
  );
}
