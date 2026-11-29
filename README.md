# Tyre Man ERP

Front-end prototype of an ERP for **Tyre Man (Online Enterprises)**, Karachi: tyres, rims, oils and parts, from vendor purchase to sale, delivery and profit.

> **Status: prototype v1.1 (Nov 2026).** It runs entirely in the browser. It starts with a small sample data set (10 orders, Oct–Nov 2026, 9 products, 3 vendors, in PKR). Everything you enter is **saved in that browser** and survives a reload. Use **Data & backup** to download a backup, restore it on another device, or reset to the sample. There is no server yet: data isn't shared between devices or users. The next step is the live build (database, staff accounts, Instagram inbox, backups).

## What you can do

- **Sell:**
  - A sale can have several items, a fitting / labour charge with the labour name, and a discount.
  - Pick an existing customer or dealer, or add a new one with phone and city.
  - Record what was paid now; the rest stays owed.
- **Invoice:** print it, or send it on WhatsApp to the customer's number.
- **After the sale:**
  - Mark online orders dispatched or delivered, or returned by the courier.
  - Mark COD received, one order at a time or a whole courier payment at once.
  - Record customer and dealer payments.
  - Return items (back to stock or written off), void a wrong order with a reason, or edit customer details.
- **Stock:**
  - Add inventory from a vendor; the cost posts to the vendor ledger.
  - Reorder straight from low-stock alerts.
  - Adjust a stock count, or record damage and claims with any supplier credit.
- **Money:**
  - Every sale, payment, refund, purchase, delivery charge, expense and write-off is in Transactions.
  - Expenses can be edited or deleted.
  - Profit and loss can be compared with the previous period, printed, or downloaded for Excel.
- **Find things fast:**
  - The search box in the top bar finds customers, phones, orders, tyre sizes, cars and vendors. Press `/` to jump to it.
  - The dashboard shows a "Today" strip.
  - On phones there is a floating **+ New sale** button.

## Open it

No install needed. Either:

- double-click `index.html`, or
- serve the folder, e.g. `npx serve .` or `python -m http.server`, and open the address it prints.

## Sign-in and the password environment variable

The ERP opens on a sign-in screen. Accounts come from `js/config.js`, which is **generated from environment variables** and never committed (it's in `.gitignore`).

| Variable | Required | Meaning |
|---|---|---|
| `ERP_PASSWORD` | yes (or the hash below) | The sign-in password. Only its SHA-256 hash is written to `js/config.js`. |
| `ERP_PASSWORD_HASH` | alternative | A SHA-256 hex hash, if you'd rather not pass the password itself. |
| `ERP_USERNAME` | no | Sign-in name. Default `admin`. |
| `ERP_DISPLAY_NAME` | no | Name shown after sign-in. Default `Owner`. |

**Locally:**

```bash
ERP_PASSWORD='choose-a-strong-password' node scripts/build-config.mjs
```

On Windows PowerShell:

```powershell
$env:ERP_PASSWORD='choose-a-strong-password'; node scripts/build-config.mjs
```

**On GitHub Pages:** `.github/workflows/pages.yml` runs the same script on every push to `main`.
1. Add `ERP_PASSWORD` (and optionally `ERP_USERNAME`) under **Settings → Secrets and variables → Actions**.
2. Set **Settings → Pages → Source** to **GitHub Actions**.

**Other hosts (Netlify, Vercel, Cloudflare Pages):** set the same variables in the host's dashboard, and set the build command to `node scripts/build-config.mjs` with the output folder `.` (the project root).

If no `js/config.js` exists (plain local preview), a demo account is used: `admin` / `tyreman2026`. This demo account turns off as soon as a config is generated.

> **Limits of this prototype sign-in:** it runs in the browser, so it keeps casual visitors out but can't stop someone who reads the page source. Don't put real customer or financial data behind it. The live build moves accounts, password hashing and sessions to the server.

Works on desktop and phones. Under 760 px wide it switches to a mobile layout with a bottom tab bar, and tables become cards.

## What's in it

| Screen | What it does |
|---|---|
| **Dashboard** | Quick search for stock by size, brand or car. Buttons for New sale, Add inventory and Expense. Sales, net profit, tyres sold and COD with couriers. Sales by month and channel, best-selling sizes, top cars, low stock, tyre age by DOT code. |
| **Inventory** | Tyres, rims, oils and parts with stock, landed cost, price, value and reorder status. Each item shows stock batches by vendor, with DOT and landed cost. **+ Add inventory** receives stock from a vendor (several items per receipt, optional freight, customs, clearing and transport) and posts the cost to the vendor ledgers. |
| **Orders & Sales** | Shop, online and dealer orders. Each order shows its profit and which vendor batch every item came from. |
| **Deliveries & COD** | Courier, tracking number, delivery status, returns, and COD each courier still owes. |
| **Customers & Dealers** | Spend, orders and balances for retail customers and wholesale dealers. |
| **Vendors** | Suppliers and import-cost vendors. Each has a ledger with bills, payments and a running balance, plus the items they supply and the last price paid. You can record payments and add or edit vendors. |
| **Transactions** | Every sale, purchase, delivery charge, expense and claim, filterable and copyable to Excel. |
| **Financials** | Profit and loss for tyres, rims, oils & parts and services, using real landed cost, oldest stock first. Delivery, claims and running costs are separate lines. Also by channel, by month, and money owed. |

**On hold:** the Shipments screen (container landed-cost breakdown and sell-through). It's hidden from the menu until after the client meeting; its code (`vShipments` in `js/app.js`) is kept.

## Files

```
index.html                      page shell and sign-in screen
css/styles.css                  all styles (Inter font, light/dark themes, mobile layout)
js/app.js                       sample data, calculations, screens, forms, sign-in
js/config.js                    generated from environment variables (not committed)
scripts/build-config.mjs        writes js/config.js from ERP_* variables
.github/workflows/pages.yml     deploys to GitHub Pages using repository secrets
assets/tyreman-logo.png         logo, also the default brand logo
```

### Where things are in `js/app.js`

- **Master data:** `SKUS` (products), `VENDORS`, `CARS`, `CITIES`, `COURIERS`.
- **Review data:** the `seed()` block. `receive()` adds stock from a vendor, `order()` adds an order. Edit these to change the sample.
- **Stock model:** each receipt creates *lots* with a landed unit cost. Sales consume lots oldest first (`take()`), so the cost of goods in every report is the real landed cost.
- **Vendor ledger:** bills are in `payments`, money paid out is in `vpay`. `venBal(id)` gives the balance. `recordVendorPayment()` pays the given bill first, then the oldest bills.
- **Screens:** `vDashboard`, `vInventory`, `vOrders`, `vDeliveries`, `vCustomers`, `vVendors`, `vLedger`, `vFinancials`.
- **Forms:** `modalAddStock`, `modalSale`, `modalExpense`, `modalVendor`, `modalPayVendor`.

## Next: live build

1. A database (PostgreSQL) and an API to replace the in-memory sample data.
2. Staff logins with roles: Owner, Manager, Accountant, Counter, Online desk.
3. Import current stock, vendor opening balances and customers from Excel.
4. Courier integration (TCS, Leopards, M&P, Trax) for tracking and COD reconciliation.
5. FBR-compliant tax invoices, if required.
6. Hosting (office PC or cloud), HTTPS, and nightly backups.
