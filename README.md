# Bütçe Takip — Personal Budget Tracker

[![CI](https://github.com/yusuftopal-eng/budget-tracker-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/yusuftopal-eng/budget-tracker-mobile/actions/workflows/ci.yml)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![License](https://img.shields.io/badge/license-MIT-green)

An offline-first budget app for iOS, Android and the web, built with **Expo**, **React Native** and **TypeScript**.
Track income and expenses, set monthly limits per category, automate rent and salary with recurring rules, and export
to a CSV that opens correctly in Turkish Excel.

![Screens in light mode](docs/screenshots/showcase-light.png)
![Screens in dark mode](docs/screenshots/showcase-dark.png)

## Features

- **Monthly overview**: balance, income vs. expense, a category donut chart, the tightest budgets and recent activity; browse previous months.
- **Transactions**: grouped by day with daily net totals, search that ignores case and Turkish characters (*dogum* finds *Doğum günü*), filter by type.
- **Budgets**: a monthly limit per expense category; warning at 80 %, red when exceeded, with "remaining" or "over by" amounts.
- **Recurring transactions**: "repeat every month" on any new transaction. Months missed while the app was closed are caught up on launch; the 31st becomes the last day of shorter months; running twice never duplicates.
- **CSV export**: UTF-8 BOM, `;` separator and decimal commas, so Excel in Turkish locale opens it without an import wizard. Uses the system share sheet on mobile and a download on the web.
- **Turkish-first**: `₺1.234,56` formatting, input that accepts `1.234,56`, `1234,5` or `₺ 250`, Turkish month and weekday names, correct `i → İ` upper-casing.
- **Light and dark mode**, accessible labels on controls, works on phones, tablets and desktop browsers.

## Engineering notes

| Decision | Why |
|---|---|
| Money as integer **kuruş** | `0.1 + 0.2 !== 0.3`; integers keep totals exact. |
| Dates as `YYYY-MM-DD` strings | A transaction entered at 23:30 must not move to the next day when the time zone changes. |
| Pure domain layer (`src/domain`) | Money parsing, month math, summaries, budgets, recurring rules and CSV have no React or storage imports, so they are tested directly. |
| Zustand + AsyncStorage persistence | Small, synchronous API; data stays on the device; the store is versioned for future migrations. |
| Recurring rules remember `lastGenerated` | Makes generation idempotent and lets the app catch up after weeks offline. |
| Platform files (`*.web.ts`) | Native share sheet vs. browser download, native vs. browser confirm dialogs, without `if (Platform.OS)` in screens. |

## Project structure

```
src/
  app/                    Expo Router screens
    (tabs)/               Overview, Transactions, Budgets, Settings
    transaction/[id].tsx  Add / edit form (modal)
  domain/                 Pure TypeScript business logic
    money.ts dates.ts summary.ts recurring.ts csv.ts defaults.ts types.ts
  store/budget-store.ts   Persisted Zustand store
  components/             UI kit, donut chart, rows, month switcher
  lib/                    Platform-specific share and confirm helpers
  __tests__/              Jest tests (domain, store, form flow)
```

## Getting started

Requires Node.js 22.

```bash
npm install
npm start          # press i / a for a simulator, or scan the QR code with Expo Go
npm run web        # run in the browser
```

Load sample data from **Ayarlar → Örnek verileri yükle**.

### Quality checks

```bash
npm run lint       # ESLint (expo config) + Prettier
npm run typecheck  # tsc --noEmit, strict mode
npm test           # 39 Jest tests, including a full form flow rendered with Expo Router's testing library
npm run build:web  # static web build in dist/
```

### Native builds

`eas.json` defines `development`, `preview` (installable Android APK) and `production` profiles:

```bash
npx eas-cli build --profile preview --platform android
```

## Roadmap

- Multiple accounts (cash, card) and transfers between them
- Native date picker and custom categories
- Optional encrypted cloud backup

---

## Türkçe özet

iOS, Android ve web'de çalışan, internet gerektirmeyen kişisel bütçe uygulaması (Expo + React Native + TypeScript).
Gelir/gider kaydı, kategori bazında aylık bütçe limitleri (%80'de uyarı), her ay otomatik eklenen tekrarlayan işlemler (kira, maaş),
Türkçe karakter duyarsız arama ve Türkçe Excel'de doğrudan açılan CSV dışa aktarma içerir. Tutarlar kuruş cinsinden tam sayı olarak tutulur,
iş mantığı arayüzden ayrıdır ve 39 testle doğrulanır. Çalıştırmak için: `npm install && npm start`.

## License

MIT
