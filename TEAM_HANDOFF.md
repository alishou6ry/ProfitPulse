# Team 15 — PD3 Ownership and Hand-Off

**Rule:** Every member codes their assigned feature(s), pushes commits from their own GitHub account, and is prepared to explain their own HTML, CSS, and JavaScript at the final Q&A. The prepared baseline is not proof of their own work.

| Member | ID | Pages to own and test | Required understanding |
|---|---|---|---|
| **Youssef Ghazy** | 19001369 | `health.html` and `assets/js/pages/health.js` | Monthly filtering, total revenue, total expenses, profit/loss, warning, no-data state, reads shared records |
| **Mohamed Adel** | 19002015 | `revenue.html` and `assets/js/pages/revenue.js` | Add a sale, positive validation, source/month filters, totals, persistence |
| **Mohamad Soliman** | 19002980 | `expense-entry.html` and `assets/js/pages/expense-entry.js` | Add/edit expenses, fixed vs variable, categories, date, required fields, storage updates |
| **Fady Samuel** | 19001977 | `spending-review.html` and `assets/js/pages/spending-review.js` | Filter by month and type, category totals, delete with confirmation, no-data states |
| **Youssef Lauaie** | 19007964 | `break-even.html` and `assets/js/pages/break-even.js` | Contribution per unit, `Math.ceil` break-even, expected profit, trial price, input validation |
| **Youssef Omar** | 19001258 | `cash-runway.html` and `assets/js/pages/cash-runway.js` | Cash flow forecasting, 6 month-end balances, first negative month, month-by-month table, input validation |
| **Selim Tamer** | 19001522 | `scenarios.html` and `assets/js/pages/scenarios.js` | Apply revenue/cost percentages to the base forecast, compare 6 months, reset, permitted ranges |
| **Ali Shoukry** | 19001391 | `supplier-fx.html` and `assets/js/pages/supplier-fx.js` | `fetch`, JSON, `async`/`await`, dynamically enumerated currencies, three-provider API failover, EGP-base inverse rate, timestamps, validation, provider attribution (also review `assets/js/fx-api.js`) |

**Shared coordination:** Agree who maintains `core.js`, `calculations.js`, `style.css`, shared Overview navigation and mobile styling. Review all integration changes as a team. No member should overwrite the shared code without warning.

**Original PD1 story numbers stay attached to the feature, even if owner changes:**

- Financial health: US-01, US-02.
- Revenue: US-03, US-04.
- Record expense/edit: US-05, US-13.
- Spending review/category totals: US-06, US-14.
- Break-even/pricing: US-07, US-08.
- Runway: US-09, US-15.
- Scenarios: US-10, US-16.
- Currency/API: US-11, US-12.

**Suggested GitHub workflow:**

1. Team leader creates/confirms a shared repo and invites every member with write access.
2. Each person clones the project, creates a branch e.g. `feature/ghazy-health`, and opens their feature code.
3. Each person studies and improves their own HTML/JS, then commits only the corresponding files from their **own GitHub account** (plus any coordinated shared changes).
4. Open pull requests, review, merge and resolve conflicts.
5. Do a full navigation, formula and API check on the integrated code before the deadline.

```bash
git clone <team-repository-url>
cd ProfitPulse
git checkout -b feature/your-feature
# Edit and test your files
git add <your-page.html> assets/js/pages/<your-feature>.js
git commit -m "Implement <your feature>"
git push -u origin feature/your-feature
```

**Before final presentation:** Every person must answer: What problem does the feature solve? What triggers its JS? What input validation exists? What data are saved or read? How is the result calculated? What happens on invalid input? How does navigation work? Can they explain relevant code line by line?
