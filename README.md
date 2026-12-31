![PennyScope — Financial Management System](logo.svg)

**PennyScope** is a static, open-source example of a local educational financial management workspace. It implements ten sample workflows for sample personal finances using dependency-free HTML, CSS, and native JavaScript.

> **Educational simulation only.** Never enter real banking credentials, account identifiers, actual transactions, lender information, private financial records or payment details. PennyScope neither connects to financial institutions nor facilitates real payments or transfers. It is not financial, tax or legal advice, accounting software, a debt calculator or a production financial product.

## Working workflows

| Area | Implemented behavior |
| --- | --- |
| Overview | Selected-month income, expense and net figures; derived sample balances, spending breakdown and shortcuts |
| Demo accounts | Sample nickname/type/opening balance CRUD, exact signed ledger-derived balance; linked-account delete protection |
| Income & expenses | Sample transaction CRUD, fixed income/expense categories and account/date/amount validation, month/type/search filters |
| Monthly cash flow | Rolling six-month arithmetic comparison; current and prior-month difference |
| Budgets & spend | One limit per category and month; actual matching expense sum, progress/over-limit indication, CRUD |
| Recurring bills | Monthly day 1–28, active/paused state, current due/overdue/next due dates, confirmed sample expense record and duplicate-month protection |
| Sample goals | Sample target, saved snapshot and example target date, editable progress |
| Debt snapshots | Original and current outstanding synthetic amounts, snapshot date, simple difference/progress (not a repayment model) |
| Reports & export | Filtered ledger rows with exact signed integer paise; CSV download with escaped text and spreadsheet formula neutralization |
| Activity & data | Recent 120 local change records, collection counts, JSON export for inspection, confirmed sample reset |

## Example data and assumptions

- Currency is **illustrative INR only**; decimal input converts to integer paise exactly, no floating-point rupee accumulation. Reports use signed integer paise; income is positive, expense is negative.
- Account balances include opening balance plus all stored ledger entries, independent from the month filter. No account reconciliation, real transfers, future cash projection, taxes or fees.
- Dates use UTC calendar day/month for current reports; seed samples span the demo current and previous month and may be on future days within a sample month. This is sample scenario data, not observed transactions.
- Monthly bill due dates are limited to days 1–28. Unrecorded current-month dates earlier than today's UTC date show overdue. If already recorded, the next unrecorded future month is shown. There is no automatic carry-forward of previously skipped months. Recording a sample creates a linked sample expense for the selected month and blocks duplicates; reversing it removes that expense. Editing a bill does not rewrite previous entries. No actual bills are paid.
- Goal/debt snapshots are manual and independent of ledger balances. They simplify sample amounts and do not model interest, lending, tax or repayment advice.
- Local history is bounded and records identifiers/action types rather than free-text fields. It is not secure or immutable. Browser localStorage may be changed by the browser/user; export and reset do not sync devices.
- JSON exports are local files for inspection; importing a file is not implemented. Browser storage fallback is in-memory if storage is blocked.

## Guided walkthrough

A first-visit tour explains the implemented workflows. Skip it, navigate back/next, close with Escape, or reopen using **Help / Tour**. Read [the project-specific workspace guide](GUIDE.md) for a complete practice sequence.

## Run locally

No runtime dependency installation or build step.

    python3 -m http.server 8000

Open http://localhost:8000. For Node.js 20+:

    npm test
    npm run check

## GitHub Pages deployment

1. Fork this public repository.
2. Open Settings → Pages, select Deploy from a branch, main and /(root).
3. Save and wait for deployment. All app assets use relative URLs and navigation uses hashes.

## Architecture

- index.html, styles.css: responsive workspace.
- mark.svg, logo.svg: original PennyScope visual identity; icon is embedded in the app and favicon.
- model.js: sample scenario, exact-cent rules, validation, due-date and report calculations, local history and persistence.
- app.js: accessible navigation, dialogs, filterable reports and local downloads.
- tests.test.js: Node model regression tests and entrypoint view rendering smoke.
- .github/workflows/tests.yml: automated Node CI.

**Proposed only / not working:** real financial connections, bank imports, user accounts, multi-device sync, secure storage, file import, transfers, tax/interest calculation, automated transaction decisions, reminders or payments. No inactive UI claims these exist.

## Contributing

Feature ideas, feedback and questions are welcome in GitHub Discussions. Use Issues for reproducible bugs and use synthetic data only. Please read [CONTRIBUTING.md](CONTRIBUTING.md). Suggested learning extensions include accessible visual comparisons, improved month navigation, keyboard/browser regressions and more precise report filters; these are not claimed as open issues.

MIT licensed. See [LICENSE](LICENSE).

## Public workspace access and review planner

Open the project homepage, then click **Fill account details** to populate the shared sample account **admin@pennyscope.com** / **Admin#9999**. Select **Open sample workspace →** to enter (filling does not sign in). This sign-in screen is a browser-only interface, not authorization or private storage. Do not enter real credentials, financial records, or personal information. Use Sign out to return to the homepage.

On the dashboard, open **Review appointments & map** to plan a local review. Choose a topic, date, a half-hour time and online review or an illustrative desk; the workspace rejects a duplicate scheduled slot. Complete or cancel a review, inspect counts and restore example reviews. No real appointment or invitation is created. The map is schematic, not an operating branch or location service.

## Communication drafts / WhatsApp

Choose **WhatsApp drafts** near the top of the local workspace. The page suggests a generic message purpose based on the current workflow. Select a template, review, then choose **Open WhatsApp** to open the unedited template in WhatsApp and select a recipient yourself. Edit and copy a draft locally; edited drafts never enter the WhatsApp URL. No recipient is preset. Messages are not sent automatically, no API or webhook is used, and no record is accessed by the draft feature. Never enter personal, medical, employee, student, financial, account, or other sensitive information. The chosen fixed template is handed to WhatsApp only on your explicit click.

## Staff & payroll

Open the sample workspace and choose **Staff & payroll** near the top of the workspace.

1. **Employees:** add or edit sample staff labels, roles, and hourly rates (integer paise).
2. **Leave:** request inclusive dates, then approve or decline. Resolve conflicting shifts before approval.
3. **Shifts:** select an employee, date and same-day start/end; overlapping shifts and approved leave are rejected.
4. **Payroll:** choose a date range and calculate illustrative gross pay from scheduled minutes and the current sample hourly rate, rounded per employee. This is not attendance verification, statutory payroll, a payslip, a shared HR database, or an actual payment.

The workforce area is browser-local and separate from other record models, including existing staff or payroll records. Use fictional labels and amounts; do not enter real employee information. Reset only workforce sample records from the staff workspace. For a dedicated payroll workflow, explore [PayLedger](https://vikram-pagadala.github.io/payroll-management-system/). Send feature ideas through this project's GitHub Discussions.


## Interaction and accessibility

Short press feedback, disclosure transitions and success/error feedback use one motion language in light and dark mode. Successful record changes use a small check reveal; informational and failed actions remain distinct. Reduced-motion preferences disable these effects. Native scrolling and keyboard workflows are preserved. No new library or backend is required.


All sample monetary amounts use Indian rupees (INR, ₹) and paise. Existing synthetic numeric values are retained; this is a presentation change, not an exchange-rate conversion. Legacy internal keys ending in `cents` or `Cents` store integer paise and remain compatible. CSV has explicit `currency`, `amount_paise`, `signed_paise` columns.


### Filter and export reports

In Reports & exports choose From date and/or To date to query the sample ledger across months. Clear dates to return to the selected Month; the Search and Type filters also apply. The preview displays the matching record count and totals. **Download filtered CSV** exports only those rows, retaining INR and paise metadata where applicable. Choose **Print / Save as PDF** to open your browser's print dialog for the report title, range, totals and matching rows; select Save as PDF yourself if available. No data leaves this browser. Empty date filters are open-ended; reversed or invalid dates prevent exports until corrected. On phones and tablets the date inputs wrap and report tables scroll inside their report panel.
