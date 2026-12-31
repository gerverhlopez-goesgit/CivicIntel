# CivicIntel · California’s changing coast

This preview adds a route at `/coast` to the existing Next.js App Router project. The installed site keeps its current homepage, `/atlas`, API, and research pages. The package requires no additional npm dependencies.

## Install on Windows

Save the ZIP in Downloads. Open PowerShell at the root of the CivicIntel repository. Run this block once. It stops before extraction if the destination already exists.

```powershell
& {
  $ErrorActionPreference = "Stop"
  $zip = Join-Path $HOME "Downloads\CivicIntel_Coast_Next.zip"
  if (-not (Test-Path -LiteralPath ".\app\page.tsx" -PathType Leaf)) {
    throw "Open PowerShell in your civic-intelligence-lab project."
  }
  if (Test-Path -LiteralPath ".\app\coast") {
    throw "A coast folder already exists. Check it before installing."
  }
  Expand-Archive -LiteralPath $zip -DestinationPath .
  Get-ChildItem -LiteralPath ".\app\coast"
  npm.cmd run dev
}
```

Open http://localhost:3000/coast or use the port shown by Next.js. If the dev server is already running, omit the npm command and use its existing port. For a manual install, extract outside the repository and copy the entire coast directory into app. Keep the fonts, coast.csv and indicators.csv subfolders intact.

## What to review

1. Compare /coast with /atlas. In the coastal section, choose each reporting date. Select a sea level scenario and move the slider with the arrow keys. The intermediate scenario should show 0.8 ft for 2050 and 3.1 ft for 2100, relative to 2000. Download the coastal dataset to check all 51 records. Select Air quality map to reach the county map. Select a county or click a polygon. Change the indicator, zoom, and reset the view.
2. Open Quantifying Welfare. Enter six monthly amounts in US dollars. The comparison subtracts housing and transport costs from take-home pay in each place. The prototype makes no estimate of total welfare. Inputs remain in the current browser tab and clear on reload.
3. Open Pollution Economics to visit the existing model. Filter the research grid. Both network studies have separate links to their research and network pages.
4. In Data, download the 58-county snapshot. Inspect the source notes and methodology.
5. Review keyboard navigation and reduced motion. Stop the server with Ctrl+C, then run `npm.cmd run build` for the full repository before deployment. No Git or Vercel action is performed by this package.

## Coastal research

Read COAST_RESEARCH.md for the evidence behind the lead story and the proposed camera and economics studies. The illustration in CoastArt.tsx is original, drawn for the page. It represents a California bluff and beach and has no geographic scale. Both datasets and their controls work without a camera feed or a classroom workbook.

Update the study in coastData.ts and document any new sources and dates before publishing. The spending panel only changes when readers select a financial report. A sea level scenario never changes the observed project accounts. The two downloads are independent.

## Photography

The two gray image frames retain the specified 16:9 and 4:5 proportions. In CivicAtlas.tsx, find the networks array. Place your own image files under public/images. Set each entry's src to the public URL, for example `"/images/sugarcane.jpg"`, and describe the specific photograph in alt. Leave src empty to keep the placeholder. Images are cropped to fit the frame.

## Content and analysis

- The supplied v2.4 text is a display label in CivicAtlas.tsx. The dot marks the presence of an available atlas. The PM2.5 series is historical.
- The design uses Inter and IBM Plex Mono with licenses in fonts. Golden Gate Rust appears in the large heading, and darker rust supports small text on the alabaster surface. The CI mark has a small gold detail. The hero contains a 24px dot pattern. The module drawings illustrate the subject without representing measurements.
- The mission strip links to the lab's public methodology. Five investigations link to existing article anchors.
- The full app starts with county-snapshot.json and requests /api/california-pollution. The saved copy stays visible during retrieval. A failed request shows a retry control. The existing server route and its upstream cache policy are unchanged. A warning about a large CSV can still appear in that route's logs.
- The standalone HTML uses the saved records, with site links pointing to civicintel.world. It can run offline, except for those links and the external source files.
- The CSV always exports the pinned snapshot so a download can be reproduced even if the live API later changes. The Next.js export lives under /coast/indicators.csv. Keep this folder if using the component on a second page.
- The API snapshot was retrieved on December 31, 2026 from https://civicintel.world/api/california-pollution. Both fields for all 58 counties were independently checked against the California CSV linked in county-snapshot.json using the weighting rules in the supplied API.
- County PM2.5 is the population-weighted average of valid tract estimates for 2022–2024, excluding wildfire-smoke days. The burden measure averages statewide tract pollution-burden percentiles using population weights. These exploratory summaries do not establish official county ranks, current conditions, health effects, or dollar costs.
- For each metric, the calculation weights valid tract values by ACS2024Pop, excluding missing values and nonpositive populations. The PM2.5 map uses boundaries of 6.5, 8, 9.5, and 11 µg/m³. The burden map uses 20, 40, 60, and 80. A value at a boundary enters the higher interval. These are display categories.
- Geography uses US Atlas 3.0.1 (U.S. Census Bureau) and World Atlas 2 (Natural Earth). See https://github.com/topojson/us-atlas and https://github.com/topojson/world-atlas.

## Verification scope

The route was production-built in a Next.js test application with the earlier Atlas and API. The live research destinations were checked by HTTP. Run the build in your actual repository to confirm its layout, global styles, and package versions. The original homepage and Vercel deployment were left untouched.

## Guideline 6 · The golden rule for CivicIntel copy

Write for the person who will use the page. Keep the original meaning and choose words that fit the reader’s question. If a style choice makes a fact harder to understand, clarity comes first.

Name the agency, dataset, or study behind a claim. Give the place, time period, and units when they matter. Distinguish what people measured from what a model estimates. Keep uncertainty that changes how someone should read the result.

Cut filler, sales language, stock introductions, and sign-offs. Use a heading only when it helps someone find an answer. Read the text aloud and vary the rhythm where it sounds mechanical. Use em dashes sparingly.

For example, the county map explains population weighting in everyday terms. A tract with twice as many residents contributes twice as much to the county average.
