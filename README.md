# ProfitPulse — Team 15 · GIU BINF301 · PD3

**Small Business Survival Dashboard** · Multi-page HTML/CSS/JavaScript site · December 2026

> **Course demo:** All saved records are illustrative and live only in the current browser's `localStorage`. There is no real banking connection, user authentication, cloud database, or financial guarantee. The Supplier FX page obtains a public reference exchange rate over the network and labels the provider.

## START HERE: A currencyapi.com API key is REQUIRED

Follow `SETUP_API_KEY_FIRST.txt`. **Stop any old `py -m http.server` process first**. Create `CURRENCYAPI_KEY.txt` locally with your private key, then launch `py run_profitpulse_server.py` (NOT `py -m http.server`). All other web features remain functional. The backend proxy protects the key.

## Start the website locally (Windows or any platform)

**For Supplier FX, use the included Python server** (Live Server alone cannot access the private API proxy).

**Option B — Python, no installation of frontend dependencies:** Open a terminal **inside the unzipped project folder**, run:

```bash
python run_profitpulse_server.py
```

Then open `http://localhost:8000` in your browser. On Windows, use `py run_profitpulse_server.py` in Command Prompt (no launcher or security-setting changes required).

**Important:** Do not just double-click `index.html`; this project uses JavaScript ES modules, which browsers often block when opened with a `file://` URL. Serve it locally as above.

## Pages and individual ownership — updated PD2 assignments

| Screen in Figma | HTML file | JavaScript feature file | Responsible member | Student ID |
|---|---|---|---|---|
| Overview | `index.html` | `assets/js/pages/overview.js` | Shared home | — |
| Financial health | `health.html` | `assets/js/pages/health.js` | Youssef Ghazy | 19001369 |
| Revenue | `revenue.html` | `assets/js/pages/revenue.js` | Mohamed Adel | 19002015 |
| Record expense | `expense-entry.html` | `assets/js/pages/expense-entry.js` | Mohamad Soliman | 19002980 |
| Spending review | `spending-review.html` | `assets/js/pages/spending-review.js` | Fady Samuel | 19001977 |
| Break-even | `break-even.html` | `assets/js/pages/break-even.js` | Youssef Lauaie | 19007964 |
| Cash runway | `cash-runway.html` | `assets/js/pages/cash-runway.js` | Youssef Omar | 19001258 |
| Scenarios | `scenarios.html` | `assets/js/pages/scenarios.js` | Selim Tamer | 19001522 |
| Supplier FX | `supplier-fx.html` | `assets/js/pages/supplier-fx.js` | Ali Shoukry | 19001391 |

**Changed since PD1:** The ownership above follows the revised Figma design, not the allocation in the originally submitted PD1. Confirm acceptance with the TA and reflect the final mapping in the final report and GitHub contributions.

## Files

```text
ProfitPulse_PD3_All_Currencies/
  index.html                  # shared Overview
  health.html                 # Feature 1
  revenue.html                # Feature 2
  expense-entry.html          # Feature 3
  spending-review.html        # Feature 4
  break-even.html             # Feature 5
  cash-runway.html            # Feature 6
  scenarios.html              # Feature 7
  supplier-fx.html            # Feature 8 / live API
  assets/css/style.css        # shared responsive style and navigation
  assets/img/profitpulse-logo.png  # supplied ProfitPulse logo
  assets/js/core.js           # navigation, storage, HTML helpers, records
  assets/js/calculations.js   # pure formulas
  assets/js/fx-api.js         # multi-provider live exchange-rate client
  assets/js/pages/*.js        # feature implementations
  tests/calculations.test.mjs # unit tests (Node.js)
  TEAM_HANDOFF.md             # member task allocations
  PD3_CHECKLIST.md            # course checklist and final submission steps
  AI_USAGE_LOG.md             # collect AI prompts for the final report
```

## How features share data

- Revenue and expense pages save their records to `localStorage` through `assets/js/core.js`.
- Financial health reads both record types and recalculates totals for the selected month.
- Spending review reads and deletes the same expense records that expense entry creates and edits.
- Cash runway saves the six-month assumptions. Scenarios reads those assumptions and applies percentage changes; it does not invent a forecast when no valid base exists.
- Supplier FX calls a real public API and **only permits conversion after a successful rate response**.
- `Restore demo data` resets records and forecast assumptions. It overwrites data in the current browser. There is no shared/cloud persistence.

## Live API — currencyapi.com (authenticated)

Official API: `https://api.currencyapi.com/v3/latest?base_currency=EGP`. The local Python server sends the `apikey` header privately. Browser JavaScript requests only `/api/fx/latest`, never the provider directly. The provider responds with all currency codes available to your plan and the official rate update timestamp. ProfitPulse calculates `1 foreign currency unit = 1 / providerRateForCurrency` EGP because the provider base is EGP. No sample values are displayed as live rates. An API key is required. See `SETUP_API_KEY_FIRST.txt`.

**Important:** The old third-party keyless provider endpoints are NOT used by this version. Check the plan's update frequency (Free daily; Small hourly; Medium every 60 seconds). Google quotes can differ from another provider's reference rates due to methodology, delay and spreads.

## Quality checks

Run (Node.js required for testing only):

```bash
npm test
```

This checks the break-even, six-month cash, what-if, and currency formulas, plus validation of the authenticated currencyapi response. See `PD3_CHECKLIST.md` for required manual browser acceptance tests. **Testing with your own browser and internet connection is still required**.

## Group workflow — essential GIU rule

Each member must **review, improve and commit their own assigned feature** from their own GitHub account. This starter is a baseline for discussion, not evidence that eight people have individually contributed. The team leader should avoid uploading all pages as a single commit and claiming that each member wrote them. Each member must be ready to explain their HTML/CSS, JavaScript, user-story acceptance criteria, and how shared files work. See `TEAM_HANDOFF.md`.

**PD3 and Final Report deadline:** Friday, **11 December 2026, 23:59 Cairo time**. PD3 submission requires **the GitHub repository link and a ZIP of the whole project folder**. The repository freezes at the deadline. Only one team submission by its point of contact.

**Figma reference:** https://www.figma.com/design/tdmbXNkyZqwSBpdUNI7jMt?node-id=6-130

## Attribution

- App logo: Team 15 supplied ProfitPulse logo.
- Authenticated external API: https://currencyapi.com/docs/latest/ (currencyapi.com).
- No third-party JavaScript packages, UI frameworks, stock imagery, or downloaded fonts are included.
