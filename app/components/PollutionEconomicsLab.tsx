"use client";

import { useEffect, useMemo, useState } from "react";

type County = {
  name: string;
  fips: string;
  pm25: number | null;
  pollutionPercentile: number | null;
  pmTracts: number;
};
type CountyApi = {
  counties: County[];
  meta?: { source?: string; timePeriod?: string; caveat?: string };
};

const numberFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function parsePositiveNumber(input: string): number | null {
  if (input.trim() === "") return null;
  const value = Number(input);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * A transparent *demonstration* of one log-linear health-impact function:
 * beta = ln(RR per 10 µg/m3)/10
 * avoided events = (population * baseline annual events per person) * (1 - exp(-beta * delta PM2.5))
 * annual valuation = avoided events * value per event.
 * Not an EPA BenMAP/COBRA run or a calibrated county-specific estimate.
 */
export function scenarioModel(
  population: number,
  annualRatePer100k: number,
  relativeRiskPer10: number,
  concentrationReduction: number,
  valuePerCase: number,
) {
  const beta = Math.log(relativeRiskPer10) / 10;
  const baselineEvents = (population * annualRatePer100k) / 100000;
  const riskFraction = 1 - Math.exp(-beta * concentrationReduction);
  const avoidedEvents = baselineEvents * riskFraction;
  return {
    beta,
    baselineEvents,
    riskFraction,
    avoidedEvents,
    annualValue: avoidedEvents * valuePerCase,
    annualValuePerResident: avoidedEvents * valuePerCase / population,
  };
}

function NumericField({
  id,
  title,
  value,
  onChange,
  hint,
  placeholder,
  step = "any",
}: {
  id: string;
  title: string;
  value: string;
  onChange: (value: string) => void;
  hint: string;
  placeholder: string;
  step?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#193340]">{title}</label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        step={step}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-[#B8C8C6] bg-white px-4 py-3 text-base text-[#142832] outline-none focus:border-[#97713E] focus:ring-2 focus:ring-[#E0B77B]/30"
      />
      <p className="mt-2 text-xs leading-5 text-[#54666A]">{hint}</p>
    </div>
  );
}

export default function PollutionEconomicsLab() {
  const [counties, setCounties] = useState<County[]>([]);
  const [selected, setSelected] = useState("Alameda");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [concentrationChange, setConcentrationChange] = useState("1.0");
  const [population, setPopulation] = useState("");
  const [annualIncidence, setAnnualIncidence] = useState("");
  const [relativeRisk, setRelativeRisk] = useState("");
  const [valuePerCase, setValuePerCase] = useState("");
  const [endpointName, setEndpointName] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/california-pollution", { signal: controller.signal })
      .then(async (response) => {
        const result = (await response.json()) as CountyApi & { detail?: string; error?: string };
        if (!response.ok) throw new Error(result.detail || result.error || "Unable to load county data");
        if (!Array.isArray(result.counties) || result.counties.length !== 58) {
          throw new Error("The county API did not return 58 counties.");
        }
        setCounties(result.counties);
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Unable to load county indicators");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const county = useMemo(() => counties.find((item) => item.name === selected), [counties, selected]);
  const reduction = parsePositiveNumber(concentrationChange);
  const populationN = parsePositiveNumber(population);
  const incidenceN = parsePositiveNumber(annualIncidence);
  const riskN = parsePositiveNumber(relativeRisk);
  const valuationN = parsePositiveNumber(valuePerCase);
  const countyPM = county?.pm25 ?? null;
  const reducedPM = countyPM !== null && reduction !== null ? countyPM - reduction : null;
  const validReduction = countyPM !== null && reduction !== null && reduction <= countyPM;
  const validRisk = riskN !== null && riskN > 1 && riskN <= 10;
  const validInputs = validReduction && populationN !== null && incidenceN !== null && validRisk && valuationN !== null && endpointName.trim().length > 0;

  const estimate = validInputs
    ? scenarioModel(populationN!, incidenceN!, riskN!, reduction!, valuationN!)
    : null;

  function clearAssumptions() {
    setPopulation("");
    setAnnualIncidence("");
    setRelativeRisk("");
    setValuePerCase("");
    setEndpointName("");
    setEvidenceNote("");
    setConcentrationChange("1.0");
  }

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-[#CAD5CF] bg-white shadow-lg shadow-[#14313C]/5">
      <div className="bg-[#17333D] px-5 py-7 text-white sm:px-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.19em] text-[#E0B77B]">Economic scenario workbench · Phase 2A</p>
        <h2 className="mt-3 font-serif text-3xl sm:text-4xl">What could cleaner air be worth?</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-[#C4D5D7]">
          Choose a county, then supply transparent research assumptions for a hypothetical change in average PM2.5.
          The calculator implements one simplified health-impact equation; it does not provide an observed pollution cost or an EPA-model result.
        </p>
      </div>
      <div className="grid gap-0 lg:grid-cols-[minmax(0,1.08fr)_minmax(300px,0.92fr)]">
        <section className="px-5 py-7 sm:px-8" aria-label="Scenario inputs">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#93703C]">01 / Select geography and scenario</p>
          <label htmlFor="ci-econ-county" className="mt-5 block text-sm font-semibold">County</label>
          <select
            id="ci-econ-county"
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            disabled={loading || counties.length === 0}
            className="mt-2 w-full rounded-xl border border-[#B8C8C6] bg-white px-4 py-3 text-base outline-none focus:border-[#97713E]"
          >
            {counties.length === 0 ? <option value="Alameda">Loading counties…</option> : null}
            {counties.map((item) => <option value={item.name} key={item.fips || item.name}>{item.name} County</option>)}
          </select>
          {error ? <p role="alert" className="mt-3 rounded-lg bg-[#FBEBE7] p-3 text-sm text-[#873D2E]">{error} — The existing California API must be running.</p> : null}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#EDF1EB] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-[#596D6C]">Source-based baseline estimate</p>
              <p className="mt-2 font-serif text-3xl tabular-nums">{countyPM === null ? "—" : `${countyPM.toFixed(2)}`}</p>
              <p className="mt-1 text-xs text-[#566C70]">PM2.5, µg/m³ · 2022–2024</p>
            </div>
            <div className="rounded-xl bg-[#EDF1EB] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-[#596D6C]">Hypothetical improved level</p>
              <p className="mt-2 font-serif text-3xl tabular-nums">{validReduction && reducedPM !== null ? reducedPM.toFixed(2) : "—"}</p>
              <p className="mt-1 text-xs text-[#566C70]">PM2.5, µg/m³ · not a forecast</p>
            </div>
          </div>
          <div className="mt-5">
            <NumericField id="ci-delta" title="Assumed reduction in annual-average PM2.5 (µg/m³)" value={concentrationChange} onChange={setConcentrationChange} step="0.1" placeholder="e.g., 1.0" hint="A hypothetical concentration change, not an emissions reduction or a predicted effect of a policy." />
            {!loading && reduction !== null && !validReduction ? <p role="alert" className="mt-2 text-xs font-semibold text-[#9E392A]">Enter a positive reduction no larger than the selected county's estimated concentration.</p> : null}
          </div>
          <div className="mt-8 border-t border-[#E0E7E1] pt-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#93703C]">02 / Supply health and valuation parameters</p>
            <p className="mt-3 text-sm leading-6 text-[#53696C]">These fields are intentionally blank. Enter a coherent, documented set of parameters for one health outcome. Different health endpoints require different incidence and risk coefficients.</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="ci-outcome" className="block text-sm font-semibold text-[#193340]">Health outcome being modeled</label>
                <input id="ci-outcome" type="text" value={endpointName} onChange={(event) => setEndpointName(event.target.value)} placeholder="e.g., specific health endpoint" className="mt-2 w-full rounded-xl border border-[#B8C8C6] bg-white px-4 py-3 text-base outline-none focus:border-[#97713E]" />
                <p className="mt-2 text-xs leading-5 text-[#54666A]">Must match the incidence rate, epidemiological study, and valuation.</p>
              </div>
              <NumericField id="ci-population" title="Population affected (people)" value={population} onChange={setPopulation} step="1" placeholder="Enter supported population" hint="Use a population matching the study's relevant age group and geography." />
              <NumericField id="ci-incidence" title="Annual baseline incidence per 100,000" value={annualIncidence} onChange={setAnnualIncidence} placeholder="Enter supported rate" hint="Specify the same health outcome and population as the risk coefficient." />
              <NumericField id="ci-risk" title="Relative risk per +10 µg/m³ PM2.5" value={relativeRisk} onChange={setRelativeRisk} step="0.01" placeholder="Enter RR > 1" hint="Epidemiologic coefficient; must be greater than 1. Not a value from the county map." />
              <NumericField id="ci-value" title="Economic value per avoided case (USD)" value={valuePerCase} onChange={setValuePerCase} placeholder="Enter documented USD value" hint="State the valuation method and dollar year in the evidence notes below." />
              <div>
                <label htmlFor="ci-evidence" className="block text-sm font-semibold text-[#193340]">Evidence notes / citations</label>
                <textarea id="ci-evidence" value={evidenceNote} onChange={(event) => setEvidenceNote(event.target.value)} rows={3} placeholder="Source, jurisdiction, affected population, valuation dollar year…" className="mt-2 w-full resize-y rounded-xl border border-[#B8C8C6] bg-white px-4 py-3 text-sm outline-none focus:border-[#97713E]" />
                <p className="mt-2 text-xs text-[#54666A]">Notes are local to this page and are not saved or submitted.</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={clearAssumptions} className="rounded-full border border-[#8A9F9D] px-5 py-2.5 text-sm font-semibold text-[#27444D] transition hover:bg-[#EDF1EB]">Clear inputs</button>
              <a href="https://www.epa.gov/benmap/how-benmap-ce-estimates-health-and-economic-effects-air-pollution" target="_blank" rel="noreferrer" className="rounded-full border border-[#8A9F9D] px-5 py-2.5 text-sm font-semibold text-[#27444D] transition hover:bg-[#EDF1EB]">EPA method ↗</a>
            </div>
          </div>
        </section>
        <aside className="border-t border-[#CBD7D1] bg-[#EDF1EB] px-5 py-7 sm:px-8 lg:border-l lg:border-t-0" aria-label="Modeled output and methods">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#93703C]">03 / Demonstration results</p>
          {estimate ? (
            <div className="mt-5 space-y-3" aria-live="polite">
              <div className="rounded-2xl bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#556C71]">Illustrative avoided events per year</p>
                <p className="mt-2 font-serif text-3xl tabular-nums text-[#1A3944]">{numberFormatter.format(estimate.avoidedEvents)}</p>
                <p className="mt-2 text-xs text-[#607477]">For the user-specified health outcome and affected population.</p>
              </div>
              <div className="rounded-2xl border border-[#D7BA8F] bg-[#FFF8EA] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#8B6532]">Illustrative annual monetized health benefit</p>
                <p className="mt-2 font-serif text-3xl tabular-nums text-[#1A3944]">{moneyFormatter.format(estimate.annualValue)}</p>
                <p className="mt-2 text-xs text-[#596F74]">{moneyFormatter.format(estimate.annualValuePerResident)} per affected resident · dollar year is user-specified</p>
              </div>
              <p className="rounded-xl border border-[#D4C59F] bg-white p-4 text-xs leading-5 text-[#405B61]">
                <strong>Not an empirical county-cost estimate.</strong> Results are arithmetic consequences of your inputs. They have not been validated through BenMAP-CE, COBRA, or a causal policy analysis.
              </p>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-[#BACAC6] bg-white p-6">
              <p className="text-lg font-semibold text-[#203C45]">No economic estimate yet</p>
              <p className="mt-3 text-sm leading-7 text-[#526B6E]">
                Provide a named health endpoint, affected population, baseline incidence, relative risk and economic valuation to calculate a transparent hypothetical result.
              </p>
              <p className="mt-4 text-xs leading-5 text-[#7A6250]">No default epidemiological or dollar parameters are invented.</p>
            </div>
          )}
          <div className="mt-7 rounded-2xl border border-[#CBD7D1] bg-white p-5">
            <h3 className="font-serif text-xl">The model, step by step</h3>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-[#52696B]">
              <li>Estimate baseline annual events from the affected population and an appropriate annual incidence rate.</li>
              <li>Translate the study's relative risk into a log-linear concentration-response coefficient: β = ln(RR₁₀) / 10.</li>
              <li>Estimate avoided events as baseline events × [1 − exp(−β × PM2.5 reduction)].</li>
              <li>Multiply avoided events by the appropriate dollar valuation per event.</li>
            </ol>
            <p className="mt-4 border-t border-[#DDE5E0] pt-4 text-xs leading-5 text-[#61787A]">
              This is a simplified illustrative form of a health-impact function, not the complete EPA workflow. It assumes uniform exposure change, applicable incidence and relative risk, and no uncertainty modeling.
            </p>
          </div>
          <div className="mt-5 rounded-2xl border border-[#CBD7D1] p-5">
            <h3 className="font-semibold">What is missing for publication-quality values?</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-[#53686D]">
              <li>Emissions policy scenario tied to a defensible modeled concentration change</li>
              <li>Population by age or other relevant demographic group</li>
              <li>Baseline health incidence for the matching population and endpoint</li>
              <li>Peer-reviewed concentration-response coefficients and uncertainty</li>
              <li>Appropriate health valuations, price year, and avoided double counting</li>
              <li>Comparison against EPA COBRA or BenMAP-CE outputs</li>
            </ul>
          </div>
        </aside>
      </div>
      <div className="border-t border-[#DDE5DF] bg-[#F8F9F6] px-5 py-5 text-xs leading-6 text-[#536A70] sm:px-8">
        <strong className="text-[#27434B]">Sources and scope.</strong> The baseline county PM2.5 value comes from Civic Intelligence Lab's existing
        population-weighted CalEnviroScreen 5.0 aggregation (2022–2024; identified wildfire-smoke days excluded).
        User-entered population, health incidence, epidemiological risk and dollar valuation are not provided or verified by CalEnviroScreen.
        The calculation represents hypothetical benefits of an assumed concentration reduction, <strong>not the total cost of existing pollution</strong>.
        See <a className="underline underline-offset-4" href="https://www.epa.gov/benmap" target="_blank" rel="noreferrer">EPA BenMAP-CE</a>,
        {" "}<a className="underline underline-offset-4" href="https://www.epa.gov/cobra/what-cobra" target="_blank" rel="noreferrer">EPA COBRA</a>, and
        {" "}<a className="underline underline-offset-4" href="https://oehha.ca.gov/calenviroscreen/report/calenviroscreen-50" target="_blank" rel="noreferrer">OEHHA CalEnviroScreen 5.0</a>.
      </div>
    </div>
  );
}
