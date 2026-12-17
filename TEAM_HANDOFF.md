# Team 15 | Code walkthrough

Open each HTML document beside the matching script in assets/js/pages. The shared index.html uses overview.js. The [ownership table](README.md) records responsibilities. It does not establish who authored a Git commit.

## Shared overview and navigation

Every sidebar has nine links. The active destination carries aria-current. The shared stylesheet fixes the sidebar in place on desktop and hides it off screen at 940 px and below. The menu button toggles the open and active classes. The backdrop and Escape key close the menu. The layouts stack at 700 px.

In core.js, readRecords reads profitpulse.team15.v1 and parses JSON into two arrays. On first use it saves the sample records. It creates the example forecast only if no forecast exists. saveData writes JSON back to the chosen storage key. It reports blocked storage. readRecords protects unreadable data from accidental replacement.

Overview filters the November 2026 demo records, subtracts expenses from revenue and orders the latest six transactions by date. Available cash comes from the runway opening balance. It is independent of monthly operating profit.

## Youssef Ghazy · 19001369 · Financial health

Change Reporting month in health.html. Trace updateHealth in health.js.

1. Read the month control and shared records. Clear the previous rows and reject a missing month.
2. Filter sales and expenses by the year and month in their dates. Add the amounts in piastres, then subtract costs from income.
3. Set the four card values with textContent. showHistory fills the six pairs of bars already in the HTML.
4. Check for no transactions first, then loss, break-even or profit. Show the eight latest rows.

November shows EGP 33,000 profit. October shows EGP 25,000. An unused month should show insufficient data.

## Mohamed Adel · 19002015 · Revenue

Submit a sale in revenue.html. The submit listener prevents a page refresh, validates date, source and amount, appends a record and saves it. The filters switch to the sale’s month.

Trace updateLedger. Read the array, keep the selected source, filter by month, sort newest first, sum the matching amounts and fill the table. Clear filters resets both controls. Adding EGP 777 in November changes Health revenue to EGP 145,777. A zero amount must leave the list unchanged.

## Mohamad Soliman · 19002980 · Record expense

In expense-entry.html, enter a positive amount and a description. Select category and cost type. The date, amount, description, type and category are required.

Trace editExpense. It stores the selected ID in a hidden field, copies each saved field into the corresponding input, switches the heading and buttons and focuses the description. Saving with an ID replaces that record. Saving without one appends a new record. Cancel clears edit mode. Show all expenses exposes older records.

## Fady Samuel · 19001977 · Spending review

In spending-review.html, choose a month, then switch between Fixed and Variable. The top cards and categories describe the whole month. The type filter narrows the lower list.

Trace summarize. Begin with an empty array. For each expense find the matching category, add a new group if necessary, increment its count and add the amount in piastres. Sort largest first. showCategories copies the HTML bar for each group and compares its total to the largest. Deleting requires confirmation and recomputes the summary. November supplies begin at EGP 36,000 across two entries.

## Youssef Lauaie · 19007964 · Break-even

Open break-even.html. Trace breakEven. Convert unit price and cost to piastres, subtract cost from price, reject a zero or negative margin, then round fixed costs divided by margin up to a whole unit.

At 60,000 fixed costs, 200 price and 80 unit cost, the contribution is 120 and the target is 500 units. At 530 sales the profit is 3,600. The trial price of 220 needs 429 units. The sensitivity table also tests a 10% discount.

## Youssef Omar · 19001258 · Cash runway

In cash-runway.html, Update forecast reads nonnegative starting cash, inflow, outflow and the first month. Trace cashProjection in calculations.js. Start with opening cash in piastres. Repeat six times. Remember the opening balance, add incoming sales, subtract costs and store the month and balances. Each closing balance becomes the next opening.

updateForecast saves valid assumptions under profitpulse.team15.forecast.v1. It fills the cards, chart and table, then finds the first negative month. Starting at 180,000 with 90,000 coming in and 112,000 going out leaves 48,000 after six months. Opening at 22,000 makes January 2027 the first negative month.

## Selim Tamer · 19001522 · Scenarios

In scenarios.html, trace compareScenarios. Read the saved plan and reject missing data or percentages outside the displayed ranges. Calculate a base projection. Multiply each flow by one plus its percentage divided by 100 and run the same projection again with the original opening balance. Subtract the base from the adjusted balance for each month.

With the default runway, −10% sales and +5% costs give monthly flows of 81,000 and 117,600. Month six closes at −39,600, a change of −87,600 from the base. Reset sets both percentages to zero without changing the saved forecast. The prototype's illustrative scenario figures are superseded by the calculation.

## Ali Shoukry · 19001391 · Supplier FX

Open supplier-fx.html. In the browser Network panel, press Update rates and open the USD request's Response tab. Use the real response for the demo. The endpoint is [open.er-api.com/v6/latest/USD](https://open.er-api.com/v6/latest/USD).

1. The click listener calls the async updateRates function. Disable conversion and show loading while waiting.
2. Await fetch, check the HTTP status and await response.json(). Only the public endpoint is requested. No invoice or vendor information is sent.
3. validQuote checks result, base_code, rates.USD, rates.EGP, time_last_update_utc, time_last_update_unix and time_next_update_unix. The browser needs a correct clock.
4. showCurrencies lists positive numeric rates from the JSON. Typing filters locally. Selecting a currency recalculates without making another request.
5. In calculate, rates.EGP gives pounds per USD. Dividing by rates[selected currency] gives pounds per unit of that currency. Multiply by invoice amount before rounding for display. Add shipping once in EGP. The rate label and update time come from the same response.
6. A failed request clears the usable quote and disables estimation. A 429 response asks the user to wait 20 minutes. A valid table is reused for the tab until the provider's next update.

## Team review

Each member should test their feature, explain the shared files, disclose AI assistance and preserve their own contribution history. Record all prompts in the report appendix. Use the actual site, GitHub source and clickable Figma prototype during the presentation. Keep the successful FX screenshot available in case the connection drops.
