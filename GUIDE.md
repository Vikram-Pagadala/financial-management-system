# PennyScope workspace guide

Explore personal finance workflows using sample records only. This browser-local educational workspace does not connect to banks, offer financial advice or perform real payments.

On your first visit, the site opens the optional accessible walkthrough. Choose Start tour, use Next/Back, or select Explore to navigate to that workflow; Skip tour, Close, and Escape dismiss it. After dismissal this browser remembers your preference where storage is available. Reopen at any time with **Help / Tour**; no sample records are modified by the guide.

## Dashboard visuals

Overview charts show sample expense categories, monthly income versus expenses on a shared scale, and manually entered goal snapshot progress. The figures come from the selected month or current saved records. The decorative vector illustration is not a data chart. Join project Discussions to share suggestions about the dashboard.

## Explore in this order

1. **Start with the monthly overview.** Choose a month to review sample income, expenses, net cash flow, category spending and bill status.
2. **Explore sample accounts and ledger.** Create a sample account using a nickname beginning with Demo, then enter sample income or expense records. Account balances are calculated from opening amounts and stored entries.
3. **Compare cash flow and track budgets.** Review rolling monthly cash flow, then use Budgets & spend to set one sample limit per category and month. Observe over-limit indicators as expense records change.
4. **Manage recurring bills.** Set an active or paused sample bill and due day. Record one sample bill expense in the selected month; this logs a local entry and never performs a real payment.
5. **Review goals and debt snapshots.** Track manually entered target/saved values and sample debt outstanding snapshots. They are independent of ledger balances and do not model interest or recommend actions.
6. **Download reports and review history.** Filter ledger rows, export CSV, then review local activity and export a workspace JSON for inspection. Reset recreates sample records; import is not implemented.

The sample workspace and history are local to this browser. Export files are created locally. Reset clears sample operations, not the walkthrough preference; Help / Tour always reopens it.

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


All sample monetary amounts use Indian rupees (INR, ₹) and paise. Existing synthetic numeric values are retained; this is a presentation change, not an exchange-rate conversion. Legacy internal keys ending in `cents` or `Cents` store integer paise and remain compatible.


### Filter and export reports

In Reports & exports choose From date and/or To date to query the sample ledger across months. Clear dates to return to the selected Month; the Search and Type filters also apply. The preview displays the matching record count and totals. **Download filtered CSV** exports only those rows, retaining INR and paise metadata where applicable. Choose **Print / Save as PDF** to open your browser's print dialog for the report title, range, totals and matching rows; select Save as PDF yourself if available. No data leaves this browser. Empty date filters are open-ended; reversed or invalid dates prevent exports until corrected. On phones and tablets the date inputs wrap and report tables scroll inside their report panel.
