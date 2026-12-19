# Ledger sales dashboard

Use Node 22 LTS and npm. From the extracted folder run

    npm ci
    npm run dev

Open http://localhost:3000/dashboard. For production run `npm run build` followed by `npm start`. The Next.js 15 server handles both the TypeScript UI and API. No database, credentials or external data calls are needed.

Select 2022, 2023 or 2024. Enter a minimum monthly sales amount in dollars to update the summaries, chart and CSV together. Clear the field to restore all months. Bar and line views show amounts and the pie shows each included month's share.

## Structure

The dashboard route renders a composed dashboard organism. Recharts plots are molecules, and the dashboard organism composes the reporting UI. The money formatter is shared across both. The initial page uses the same pure reporting function as GET /api/sales?year=2024&min=350000. That request returns only May (373911). Unsupported years or negative thresholds return HTTP 400.

## Data

[Zahra Nusratt's e-commerce orders dataset on Kaggle](https://www.kaggle.com/datasets/zahranusratt/e-commerce-orders-and-sales-performance-dataset) (CC0). The bundled snapshot sums Sales by calendar month of Order Date, January through December, for each year. USD is a display assumption for this demo. No currency conversion is applied.

## Revised dashboard

The desktop workspace has a persistent navigation rail, an annual overview,
year selection, three chart views, a custom revenue threshold, annual comparison
and a monthly detail table. The annual comparison always shows full years.
All other summaries and CSV exports use the filtered months. Prior-year
comparisons use the same selected calendar months. There is no prior-year
comparison for 2022.

The illustration uses CSS geometry. Icons come from Lucide and the bundled
Inter font comes from Fontsource. No remote image or font requests are needed.
The phone layout removes the navigation rail and the annual comparison panel.
The table scrolls horizontally while keeping the page width fixed.

Requests use cancellation and a short debounce so an older response cannot
overwrite a newer selection. The request state uses a discriminated union.
Loading, failure, retry and empty result states are explicit. Export is
disabled while data is unavailable. CSV files use temporary Blob URLs.

## Verification

Start the app, then run `npm test`. Set BASE_URL if using a port other than
3154. Tests exercise the running HTTP API against independently recorded annual
totals, all 36 monthly records, inclusive thresholds, fractional amounts, empty
results and invalid inputs. Run `npm run build` to check production compilation
and TypeScript. At the default development port use

    BASE_URL=http://localhost:3000 npm test

## Assignment coverage and limits

Next.js 15, TypeScript, Tailwind, atomic component folders, dashboard route,
2022 to 2024 Kaggle sales, bar/line/pie charts, custom filtering and a local API
are implemented. There is no database because this is a read-only historical
dataset. The API serves the bundled real-data snapshot, without a live Kaggle
dependency. The brief's GitHub publication step was omitted at the user's
request to keep delivery local.

The source does not specify currency. Dollar formatting assumes USD for the
assessment. No conversion or claim of live sales is made.

## Reproduce the snapshot

Download the ZIP from the Kaggle source linked above, then run

    python3 scripts/import-data.py /path/to/download.zip

The importer requires exactly one CSV and all 36 expected months. It groups
the Sales column by Order Date and writes lib/data.json. Restart a development
server or rebuild production after importing.
