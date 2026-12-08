# PD3 Completion Checklist — Official GIU BINF301 Project

**Deadline: Friday 11 December 2026, 23:59 (Cairo)**. PD3 is 30% of project grade. The Final Report (15%) is also due at the same time.

## Official PD3 requirements

- [x] Home page plus every member's feature page, implemented as separate HTML files.
- [x] Shared CSS and consistent layout with hover effects.
- [x] Responsive CSS for narrower screens — **verify on real phone / device emulation**.
- [x] Navigation from every page to every feature — **verify manually**.
- [x] JavaScript changes the page after clicking, entering or choosing data — **verify manually**.
- [x] Live public API integration code (Supplier FX) — **verify with real internet access**.
- [ ] One team GitHub repository, each member's page(s) committed by their own account.
- [ ] All eight members understand and own their committed feature; team understands shared code.
- [ ] Final ZIP of project and GitHub repo link submitted **once** by team leader.

## Feature tests to perform in a real browser

- [ ] Health: switch months; check revenue−expenses; check loss warning and no-data state.
- [ ] Revenue: save a positive sale; check total; filter by month+source; clear filters; reject zero/negative/missing amount.
- [ ] Record expense: add and edit an expense; update amount/month; verify spending totals; reject zero/negative/missing fields.
- [ ] Spending review: filter Fixed/Variable; check category totals; delete expense with confirmation; empty state appears.
- [ ] Break-even: 60,000 / (200−80) = **500 units**; trial 220 → **429 units**; block invalid prices.
- [ ] Cash runway: 180,000 + 6×(90,000−112,000) = **48,000 EGP**; show each monthly calculation; flag first negative month when conditions change.
- [ ] Scenarios: base forecast valid, lower revenue or raise costs; compare all 6 months; verify month-6 difference; Reset returns to original; block out-of-range adjustments.
- [ ] Supplier FX: live `Update rate` shows EGP rate and timestamp; valid invoice converts; changing source currency requires a new rate; error message when offline or unsupported; cannot calculate without a valid rate.
- [ ] Shared data: add a sale and expense, reload a different page, check totals update.
- [ ] Mobile: use menu and visit all screens at ~390px width; no clipped buttons or tables.
- [ ] Click through all screens and all feature action links; no dead ends.

## Submission and demonstration

- [ ] Confirm the Figma ownership changes from PD1 with your TA.
- [ ] Confirm final source files match the approved PD2 layout.
- [ ] Verify that GitHub repo contains all files, with each member's own contributions.
- [ ] Test `http://localhost:8000` after cloning repo (not just on one person's machine).
- [ ] Record a backup video/screenshots of the **live API response** for Q&A if campus internet fails.
- [ ] Save every AI prompt from all members for the Final Report Appendix; know how to explain generated code.
- [ ] Submit one ZIP of entire folder + repository link, one submission per team.

## Boundaries

This app has browser-local data, not user accounts or a shared cloud database. This matches the practical demo scope described in PD1. UI test results should not be confused with testing the real external API; they require separate verification.
