# SG MOM Notice & Proration

An offline-first calculator for **Singapore (`SG`) Ministry of Manpower (MOM) Employment Act** final-pay proration, salary in lieu of notice, and unused annual leave encashment (2025–2026).

> **Applicable Region**: Designed strictly for **Singapore (`SG`)** monthly-rated employees under the MOM Employment Act. Local estimate only — not official legal, payroll, CPF, or IRAS tax advice.

## Features

- **Incomplete-Month Salary Formula**: `Monthly Gross × (Working Days Worked / Total Working Days in Month)`, supporting 5-day, 5.5-day, and 6-day work schedules with built-in 2025–2026 Singapore gazetted public holidays and unpaid leave deduction.
- **Salary in Lieu of Notice**: Computes unserved notice days from notice date to last day of work (supporting both MOM calendar-month working-day proration and the `12 × Gross / (52 × WorkDays/Wk)` daily gross rate in Help & Rules), for either employee resignation buyout or employer termination in lieu.
- **Unused Annual Leave Encashment & Pro-Ration**: Computes `(12 × Monthly Gross) / (52 × WorkDays/Wk) × Unused Leave Days`, plus a built-in MOM annual leave pro-ration helper (`< 0.5` rounds down, `>= 0.5` rounds up).
- **Offline & Private**: Zero external runtime CDN, zero analytics tracking on local/offline files, settings saved strictly in local browser storage.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/sg-mom-notice/`. The request uses a fixed title and a random cache buster, excluding URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy and updates only via **? → Check for updates and install**.

With the page focused, press `Ctrl+S`, `⌘S`, or click **? → Download offline HTML** to save a standalone, zero-CDN `sg-mom-notice.html` file.

Supported UI languages: **English (`en`)** and **Simplified Chinese (`zh-CN`)**; unsupported primary browser languages default to English.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

Written under the pen name **TaiOne** (sounds like Taiwan).

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
