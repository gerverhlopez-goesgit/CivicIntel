# California Pollution Explorer — Data & Methods (Phase 1)

**Research status:** Prototype; no economic-cost estimates have been calculated.

## Questions

1. How do estimated non-wildfire fine-particle concentrations vary across California counties?
2. Where do census tracts within a county have higher CalEnviroScreen pollution-burden percentiles?
3. How could future research quantify public-health benefits from changes in PM2.5 exposure?

## Input source

California OEHHA, **CalEnviroScreen 5.0** (2026), tract-level CSV:
`https://publish.data.ca.gov/dataset/72b28c84-ceac-4886-9f71-d422470d2223/resource/c4e277e0-cf23-4a8f-b07e-c8544c5d3d2b/download/calenviroscreen50_070126.csv`

Fields extracted: `county`, `pm`, `PollutionP`, `ACS2024Pop`.

The `pm` indicator estimates daily-average PM2.5 concentrations across 2022–2024 **with days flagged for wildfire smoke excluded** in the OEHHA method. Units: micrograms per cubic meter (µg/m³). Estimates derive from combined satellite models and air-monitor observations; they are not real-time monitors.

For each county, we compute:

`County PM2.5 = Σ(tract pm × tract ACS2024Pop) / Σ(tract ACS2024Pop)`

Only tracts with positive, usable population and numeric PM2.5 are included. This is **CivicIntel's aggregation**, not an official OEHHA county statistic.

The secondary layer similarly computes a **population-weighted average of tract statewide `PollutionP` percentiles**. It is not a county percentile and may be less intuitive than PM2.5; use that title verbatim when interpreting it.

County boundaries are fetched from an official state GIS ArcGIS MapServer. The graphic's county shapes are simplified for fast browser rendering but are based on real GIS polygons.

## Interpretative boundaries

- County-level averaging conceals within-county variation, including highly affected neighborhoods.
- This is not a time series; source concentration years are 2022–2024 even though the data product was published in 2026.
- Identified wildfire-smoke days were excluded from the underlying PM2.5 indicator; the map is not a measure of total wildfire exposure.
- County totals and economic burdens cannot be read from PM2.5 concentrations or CalEnviroScreen percentiles.
- The tract population field (ACS2024Pop) serves only as an aggregation weight.
- Pollution may cross county boundaries; a county value does not imply the sources of emissions are inside that county.
- The ranked lists are rankings of *our aggregate descriptive measures*, not of regulatory violations or causal effects.

## Next phase, separately validated

To model the economic value of air-quality improvements, specify an intervention (e.g., transportation NOx and PM2.5 reductions), geographic emissions changes, resulting concentration changes, exposed populations, exposure-response functions, baseline incidence, monetary valuations, and uncertainty ranges. EPA COBRA or BenMAP-CE may provide a suitable model framework. Do not label any figure a total 'cost of pollution' without that work.

## Reproducibility

The route `app/api/california-pollution/route.ts` downloads official input data, checks expected columns and county counts, aggregates results, and returns transformed JSON. It refuses to render unsupported values when inputs fail validation.
