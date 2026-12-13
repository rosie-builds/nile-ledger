# دفتر النيل | Nile Ledger

دفتر محاسبة مكتبي يعمل دون اتصال. يبدأ بواجهة عربية من اليمين لليسار ودفتر عمل فارغ. اختر «دفتر تجريبي» من الشريط الجانبي لتجربة بيانات مصرية افتراضية، ثم ارجع إلى «دفتر العمل» من دون أن تختلط البيانات.

Offline desktop bookkeeping. Starts in Arabic with a blank working book. The fictional Egyptian demo book lives in a separate database. Click **English** in the top bar to switch languages.

## ابدأ هنا | Start here

1. **الإعدادات / Settings.** أضف اسم المنشأة والعملة والضريبة والترقيم. العملة لا تتغيّر بعد أول قيد. Set your company name, currency, tax and numbering. Currency locks after the first posting.
2. **العملاء / Clients.** أضف عميلًا ثم أصدر فاتورة من «الفواتير». راجع الإجمالي قبل الإصدار وصدّر PDF عربيًا أو إنجليزيًا. Add a client, then issue an invoice. Review the total before posting and choose an Arabic or English PDF.
3. **اليومية / Journal.** استخدم قيدًا سريعًا أو دفعة أو ملفًا للإيرادات النقدية والمصروفات. لتحصيل فاتورة، افتح الفاتورة وسجّل المبلغ هناك، ولا تسجّله كإيراد نقدي جديد. Use quick entry, batch entry or a file for cash receipts and expenses. For an invoice receipt, use **Record receipt** on that invoice rather than posting new revenue.
4. **لوحة المتابعة / Overview.** اختر 3 أو 6 أو 12 شهرًا وتاريخ النهاية. الرسوم من القيود الفعلية، لا أرقام ثابتة. Select 3, 6 or 12 months and a cutoff date. Charts use actual posted entries. Invoice revenue excludes output tax. Receivables and cash balances are calculated through the selected end date.
5. **النسخ الاحتياطي / Backup.** احفظ نسخة SQLite في مكان خاص. المسار الافتراضي هو مجلد بيانات التطبيق الخاص بمستخدم الجهاز. النسخة غير مشفّرة والاستعادة تستبدل الدفتر المحدد بعد الفحص والتأكيد وتحفظ نسخة تلقائية قبل الاستبدال. Save a SQLite snapshot somewhere private. It is not encrypted. Restore verifies compatibility, asks before replacing the selected book, and saves a pre-restore copy.

## Excel, CSV & JSON

- Import into **Clients** or **Cash transactions** from `.xlsx`, UTF-8 `.csv`, or a versioned JSON export from Nile Ledger. Select the sheet, map column names, then validate a preview. No rows are added before the commit. Invalid rows block the whole import; existing duplicates are reported and skipped. For otherwise identical cash entries, assign a unique external reference. When supplied, that external reference is the duplicate key for cash entries in the book.
- Limits: 4 MiB per import, 5,000 data rows per sheet, 40 columns, 20 sheets, 100 rows per batch, and 50 invoice lines. Use header row 1; dates should be `YYYY-MM-DD` or an Excel date cell. Enter money as positive decimal amounts with up to two decimal places (e.g. `1200.50`), without grouping separators. Use a matching client name if you import one. Keep phone numbers and reference IDs as text in Excel to retain leading zeros. If a spreadsheet uses formulas, save their results as values before importing.
- CSV sample client headers: `name,email,phone,address,tax_id`. Transaction headers: `date,type,category,amount,memo,client,external,currency`. Categories: `sales`, `services`, `other_income`, `rent`, `payroll`, `supplies`, `transport`, `utilities`, `marketing`, `other_expense`. Type values: `income`, `expense`. Arabic aliases are accepted for common labels. Data from untrusted third parties should be reviewed before opening in a separate spreadsheet editor.
- Exports are for clients and active cash transactions only. CSV is UTF-8 with a BOM and neutralizes formula-like text; Nile Ledger recognizes its own CSV marker and restores escaped text on re-import. JSON preserves values and includes the format version and currency. Use a full SQLite backup to copy invoices, payments, reversals, settings, and the complete journal. CSV/JSON are not a replacement for backup.

## Accounting behavior and scope

- Money is stored in exact integer minor units. Quantity and percentage use scaled integers; invoice extended item amounts are rounded half-up to the minor unit, then tax is rounded half-up on the full subtotal. Invoice, items, next number and journal posting are committed together. A posted journal entry must have balanced debits and credits, and posted journal lines cannot be edited or deleted through the app.
- Issued invoices snapshot the customer and company details. Invoices debit receivables, credit revenue and separately credit output tax. Receipts debit cash and credit receivables; overpayments and pre-issue receipts are rejected. Cash postings can be reversed while retaining their original journal entries. Tax rate defaults to 0% in the working book until configured; demo tax is a sample, not a tax recommendation.
- This release covers a local single-company, single-currency working book with a fixed chart of accounts. It is not a full ERP or filing system. No mobile sync, online accounts, bank feeds, purchase/AP, inventory, statutory filings, ETA e-invoicing, invoice credit notes/voids, payment reversals, multi-user controls, or encryption at rest. Finance staff should check tax treatment and document requirements separately before relying on it for statutory records.
- Portable refers to **no installation**. Both Windows editions save to the current Windows user's application-data directory, not the USB drive or EXE folder. Builds are unsigned; Windows may display a publisher warning. The working book is not included in the source archive or distributable.

## Build and verify

- Node.js **24** and npm, with network access for the initial install. Runtime is pinned to Electron **40.10.6** with `node:sqlite`; electron-builder and dependencies are pinned by `package-lock.json`. No external database service or native npm build is needed.
- `npm ci && npm test && npm start` to run from source.
- On Windows x64, `npm ci && npm run dist` makes `dist/Nile-Ledger-Setup-1.0.0-x64.exe` and `dist/Nile-Ledger-Portable-1.0.0-x64.exe`. On a `v1.0.0` tag, [the Windows Actions workflow](.github/workflows/windows-release.yml) builds both executables, generates SHA-256 checksums and uploads all three to the matching GitHub release. A manual run provides workflow artifacts without creating a release. Verification here used a clean `npm ci` and produced the portable Windows PE by cross-packaging. The installer cross-build requires Wine on Linux, which was unavailable here; the workflow runs on native Windows. Neither executable was opened on an actual Windows machine, and no GitHub release was published.
- The GUI smoke test drives the actual Electron app. It scripts native file chooser destinations and the restore confirmation so it can run unattended. On Linux with Xvfb and Poppler: `xvfb-run -a -s '-screen 0 1600x1200x24' node tests/ui-smoke.cjs`. It uses a temporary profile and hard-coded QA dates (13 December 2026); run on or after that date. On Windows, `node tests/ui-smoke.cjs` exercises the GUI; the PDF text/PNG steps in the test require Poppler on Linux.
- The click-through created a client and an invoice, verified **250.50 + 35.07 = 285.57 EGP** in both PDFs, posted a **100.00 EGP** receipt, posted quick and batch entries, sorted and filtered the journal, and confirmed total **21.16 EGP** in the filtered batch. Own CSV re-import flagged all three rows as duplicates. The mapped Excel rows added **875.50 EGP** to revenue and **25.25 EGP** to expenses and changed the chart. JSON client re-import flagged a duplicate. Backup/restore returned company settings to the saved snapshot. QA uses fictional records only.

## Screenshots from the running app

| Screenshot | What it shows |
|---|---|
| [Arabic dashboard](docs/screenshots/01-dashboard-ar.png) | Separate demo book, four actual charts |
| [Issued invoice](docs/screenshots/02-invoice-ar.png) | Client, line items, correct invoice amounts and export buttons |
| [Cash and invoices in the journal](docs/screenshots/03-journal-ar.png) | Sort and filter controls, postings and totals |
| [Excel mapping and review](docs/screenshots/04-excel-mapping-ar.png) | Selected worksheet, field mapping and validated records |
| [English dashboard after Excel import](docs/screenshots/05-dashboard-after-en.png) | Posted chart values and English interface |
| [Settings](docs/screenshots/06-settings-en.png) | Company identity, currency, tax, numbering and backup/restore |
| [Arabic PDF preview](docs/screenshots/07-pdf-ar.png) · [Arabic PDF](docs/screenshots/invoice-ar.pdf) | Rasterized from the exported invoice, not a mockup |
| [English PDF preview](docs/screenshots/07-pdf-en.png) · [English PDF](docs/screenshots/invoice-en.pdf) | Same invoice with English headings |
