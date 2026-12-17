# ProfitPulse | Small Business Survival Dashboard

GIU BINF301 · Team 15 · North Star Café demo

ProfitPulse helps small shop, café and service business owners who track sales and bills in separate notes or spreadsheets. It connects operating results, cost categories, pricing targets, cash forecasts and supplier invoices. It uses illustrative transactions and reference rates for planning exercises.

## Open the site

Extract the entire folder and open [Overview](index.html) in current Chrome. Keep the assets folder alongside all nine HTML pages. No installation, backend, build step or API key is required. Supplier FX needs internet access for fresh rates.

Use the same browser profile and site address throughout the demonstration. Browsers can handle storage for directly opened files differently. Ordinary static hosting such as GitHub Pages gives every page the same origin. Moving from local files to a hosted address starts a separate workspace. **Restore demo data** replaces saved records and runway assumptions after confirmation.

## Approved implementation owners

| Page | Owner | Student ID | PD1 stories |
|---|---|---|---|
| [Overview](index.html) | Team 15 | Shared | Home and shortcuts |
| [Financial health](health.html) | Youssef Ghazy | 19001369 | 01, 02 |
| [Revenue](revenue.html) | Mohamed Adel | 19002015 | 03, 04 |
| [Record expense](expense-entry.html) | Mohamad Soliman | 19002980 | 05, 13 |
| [Spending review](spending-review.html) | Fady Samuel | 19001977 | 06, 14 |
| [Break-even](break-even.html) | Youssef Lauaie | 19007964 | 07, 08 |
| [Cash runway](cash-runway.html) | Youssef Omar | 19001258 | 09, 15 |
| [Scenarios](scenarios.html) | Selim Tamer | 19001522 | 10, 16 |
| [Supplier FX](supplier-fx.html) | Ali Shoukry | 19001391 | 11, 12 |

PD1 groups the work into six areas. Expenses and cash planning each have two individually owned pages. The team contact is Ali Shoukry.

## Source guide

Each HTML file contains its navigation, headings, cards, controls and results. All pages link to [style.css](assets/css/style.css). The [core script](assets/js/core.js) handles browser storage, validation, the menu and common formatting. [Calculations](assets/js/calculations.js) handles chart values and six-month projections. Each feature has a matching file under assets/js/pages. Overview uses overview.js.

The November 2026 example has EGP 145,000 revenue and EGP 112,000 expenses. The example forecast starts in December. Open Cash runway before comparing scenarios if no valid forecast exists. See the [team walkthrough](TEAM_HANDOFF.md) for demonstrations.

## Supplier rates

The browser calls [ExchangeRate-API’s open USD endpoint](https://open.er-api.com/v6/latest/USD). Divide the EGP rate by the invoice currency rate, multiply by the invoice amount and add shipping in EGP. The page shows the publication time. A daily response can be reused in the current tab until the next update. Update rates requests the table again. Avoid repeated requests.

[Rates By Exchange Rate API](https://www.exchangerate-api.com) · [Open access documentation](https://www.exchangerate-api.com/docs/free) · [Terms](https://www.exchangerate-api.com/terms)

The original Team 15 logo, navigation artwork, system font stack and layout are retained. The [Figma design](https://www.figma.com/design/tdmbXNkyZqwSBpdUNI7jMt?node-id=6-130) records the prototype. The website calculates results from the entered values.
