# Niloy MRT (`niloy-mrt`)

Dhaka Metro Rail (MRT Line 6) fare calculator and contactless NFC card balance checker.

## Features

- **Fare Calculator**: Calculates fares and stop counts across all 17 MRT Line 6 stations (`Airport` to `Motijheel`), with one-click popular routes, station swap, and trip eligibility checks.
- **Metro Card Scanner**: Reads Web NFC NDEF card balances on supported Android Chrome devices, with a built-in **Mock Mode** and preset balances for desktop testing.

## Scripts

```bash
pnpm install
pnpm dev
pnpm lint
pnpm build
```

## Web NFC Requirements

- Android device with NFC enabled in system settings
- Chrome 89+ over HTTPS (or `localhost`)
- NDEF-compatible card (`BAL:<amount>` or numeric text record). Encrypted proprietary transit cards (e.g., MIFARE) may not expose NDEF records to Web NFC.
