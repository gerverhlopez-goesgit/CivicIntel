# CivicIntel — California Pollution Economics Lab (Phase 2A)

This is an **isolated scenario-methods prototype** for CivicIntel's existing California Pollution Explorer. It DOES NOT generate validated or official health/economic-cost estimates. It has no new npm dependencies.

## What it does
- Loads observed county PM2.5 indicators from your *existing working* `/api/california-pollution` route.
- Lets you pick a county and set a **hypothetical** concentration reduction in µg/m³.
- Requires **you** to enter affected population, outcome-specific baseline incidence, relative risk per 10 µg/m³, and a value per avoided health event.
- Uses a transparent log-linear demonstration equation and displays the arithmetic result **only when all assumptions are supplied**.
- Displays clear warnings that hypothetical output is **not observed pollution damages, not a validated county-cost estimate, and not an EPA/CalEPA BenMAP or COBRA result**.
- Leaves the homepage and working `/pollution` map untouched.

## Installation (only TWO new code files)

1. Extract the ZIP *outside* your CivicIntel project.
2. Copy `app/components/PollutionEconomicsLab.tsx` to your project's `app/components/` folder.
3. Copy `app/pollution/economics/page.tsx` to your project's `app/pollution/economics/` folder (create `economics` if needed).
4. Optionally copy `research/california-pollution/ECONOMIC_VALUATION_PROTOCOL.md` and the included PDF into your repository's research folder for the team.
5. If your development server is not running, from the project root enter `npm.cmd run dev`.
6. Browse to `http://localhost:3000/pollution/economics` (or your server's actual port).
7. Verify Alameda and Los Angeles load, change the hypothetical reduction, and test the blank-assumption state. No dollar figure should appear until you supply parameters.
8. Run `npm.cmd run build` and resolve any local issues **before committing**.

### Optional link from the full Pollution Explorer

In `app/pollution/page.tsx`, place this anchor directly under the hero introduction paragraph or beneath the map:

```tsx
<a href="/pollution/economics" className="mt-6 inline-flex rounded-full bg-[#E0B77B] px-5 py-3 text-sm font-semibold text-[#10232D] hover:bg-[#F1CB96]">
  Explore the economic modeling lab →
</a>
```

Do **not** replace `app/pollution/page.tsx`, `app/page.tsx`, or your existing API route. They have already been customized and should remain intact.

## Computation (demonstration only)

Inputs:
- `C0`: CalEnviroScreen-derived county PM2.5 indicator (µg/m³), 2022–2024 (wildfire-smoke days excluded)
- `ΔC`: hypothetical **concentration** reduction (µg/m³), not an emissions reduction
- `N`: affected population, user input
- `I`: baseline **annual** endpoint incidence per 100,000, user input
- `RR10`: study-specific relative risk per +10 µg/m³ PM2.5, user input
- `V`: endpoint-appropriate monetary value per avoided event, user input, with specified dollar year

Formula:

```
beta = ln(RR10)/10
baseline_events = (N * I)/100000
avoided_events = baseline_events * (1 - exp(-beta * ΔC))
illustrative_annual_value_USD = avoided_events * V
```

This simplified equation is not an epidemiologically complete model. Critical assumptions: uniform concentration reduction for affected people, unchanged population and baseline incidence, log-linear response, matching period and endpoint across inputs, and no modeled uncertainty.

**Never treat the difference between a county PM2.5 indicator and zero as the total monetary cost of pollution.** The current PM indicator is itself a county aggregate of non-wildfire estimated tract values; exposure is not uniformly experienced. Effects can cross county lines, and county maps conceal within-county variability.

## Suggested research pathway to defensible published figures

1. Specify a concrete intervention, pollutants, source sectors, location, year, and realistic counterfactual emissions changes.
2. Use EPA COBRA (screening) or BenMAP-CE (more detailed) to connect emissions changes to ambient concentration changes, then health events and values. Confirm model version, population files, valuation dollar year, and sensitivity bands.
3. Compare with California Air Resources Board (CARB) health-impact methodology; distinguish avoided premature mortality from morbidity to avoid double counting.
4. Validate through independent review of the chosen epidemiological and economic parameters, age stratification, geographic exposure, and uncertainties.
5. Only publish numbers with full metadata and explicit labels such as “modeled annual health benefits of a specific emissions-reduction scenario, in YYYY dollars.”

## Division of work

**Economics / Policy:** policy scenario, incidence and valuation sources, cost-benefit framework, discounting, equity, uncertainty.

**Chemical Engineering:** source sectors, emissions mechanisms, feasibility of control technologies, mass/energy assumptions, physical plausibility of the intervention.

**Joint:** source review, sensitivity assumptions, interpretation, limits, peer review.

## Trusted background sources

- EPA, How BenMAP-CE Estimates Health & Economic Effects: https://www.epa.gov/benmap/how-benmap-ce-estimates-health-and-economic-effects-air-pollution
- EPA, What is COBRA? https://www.epa.gov/cobra/what-cobra
- EPA, COBRA Web Edition: https://cobra.epa.gov/
- CARB, Community-Level Health Benefits: https://ww2.arb.ca.gov/resources/documents/estimating-community-level-health-benefits-air-pollution-control-programs
- OEHHA, CalEnviroScreen 5.0: https://oehha.ca.gov/calenviroscreen/report/calenviroscreen-50

Research prototype produced 2026-11-30. No incidence coefficients, monetary valuations, or modeled monetary claims are supplied by default.
