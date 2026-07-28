---
name: run-shopapp
description: Build, run, screenshot, and smoke-test the ShopApp Expo/React Native app. Use when asked to run or start ShopApp, take screenshots of its screens, verify a UI change renders, or check for JS/console errors in the app.
---

# Run ShopApp

ShopApp is an Expo (SDK 54) / React Native 0.81 shopping app: 4 bottom tabs
(Accueil, Categories, Panier, Profil) over 13 screens, all in French.

**The only headless-drivable target is Expo web** (`react-native-web` is a
dependency). Native iOS/Android need a device or emulator and cannot be
screenshotted from here. The agent path is `driver.mjs` — it boots the web dev
server, drives it with Playwright, writes PNGs, and fails on any console error.

All paths below are relative to the repo root.

## Prerequisites

Node + npm, then:

```bash
npm install
npm install -D playwright
npx playwright install chromium
```

`playwright` is already in `devDependencies`. If `npx playwright install
chromium` errors with `getaddrinfo ENOTFOUND cdn.playwright.dev`, it is
usually still fine — see Gotchas.

There is **no test suite** in this project (`package.json` has only
`start` / `android` / `ios` / `web`). The driver is the smoke test.

## Run (agent path)

```bash
node .claude/skills/run-shopapp/driver.mjs
```

That starts the dev server, runs every flow, writes PNGs to `screenshots/`,
prints any JS/console errors, and stops the server. Takes ~90s cold.

Pick individual flows to iterate faster:

```bash
node .claude/skills/run-shopapp/driver.mjs tabs
node .claude/skills/run-shopapp/driver.mjs product cart
```

| Flow | Screenshots | What it does |
|---|---|---|
| `tabs` | `01-accueil` `02-categories` `03-panier` `04-profil` | Visits all 4 tabs |
| `product` | `05-product-detail` | Opens the first product card |
| `cart` | `06-toast-added` `07-panier-rempli` | Adds to cart, opens Panier |
| `checkout` | `08-checkout` | Passer commande. **Needs `cart` first** — an empty cart has no such button, and the flow logs a skip |
| `profile` | `09-edit-profile` … `14-settings` | All 6 Profil sub-screens |

Together these cover all 13 screens. `profile` gets back out of each
sub-screen by pressing the already-active Profil tab, which pops its stack to
the root — no back-button hunting.

Flags:

- `--keep` — leave the dev server running (skips ~30s boot next run; read the Gotcha first)
- `--port 8099` — use another port (default 8090)
- `--out some/dir` — screenshot directory (default `screenshots/`, gitignored)
- `SHOPAPP_VERBOSE=1` — stream Metro output

**Look at the PNGs.** Exit 0 with no errors is necessary, not sufficient — a
blank or half-rendered screen still exits 0.

Selectors: most touchables render as `<button role="button" aria-label="…">`,
so drive by role+name — e.g. add-to-cart is `"Ajouter <nom> au panier"`.
**Product cards are the exception**: they carry
`aria-label="<nom>, <prix> euros, <catégorie>"` but deliberately have no
`role="button"` on web (see Gotchas), so match them by label only:
`page.locator('[aria-label*=" euros,"]')`.

## Run (human path)

```bash
npx expo start --web --port 8090
```

Then open http://localhost:8090. Press `w`/`a`/`i` for web/Android/iOS. Ctrl-C
to stop. Useless headless — use the driver instead.

## Gotchas

- **Port 8081 is unusable on this machine.** Docker Desktop's `wslrelay` holds
  it. Plain `npx expo start --web` then blocks on an interactive *"Use port
  8082 instead?"* prompt and, under a non-interactive shell, prints `Input is
  required, but 'npx expo' is in non-interactive mode` and exits without a
  server. The driver defaults to 8090 for this reason.
- **`CI=1` disables Metro's file watcher.** The driver sets it (that is what
  makes Expo non-interactive), so a server started with `--keep` will keep
  serving the bundle it built at boot and **will not pick up your edits**. This
  silently cost real debugging time — a stale server made working
  `accessibilityLabel` props look like they were being dropped. After editing
  source, re-run *without* `--keep` so the server restarts.
- **Inactive tab screens stay mounted in the DOM**, just hidden. A bare
  `.first()` can match a control on a background screen and hang until timeout.
  Always scope with `.locator('visible=true')`.
- **Tab labels are prefixed by the Ionicons glyph** (a private-use codepoint
  that survives `.trim()`), so `innerText` is `"  Accueil"`. Match tabs by
  substring, never equality. Only `Panier` sets a real `aria-label`
  (`"Panier, vide"` / `"Panier, N articles"`), because `App.js` sets
  `tabBarAccessibilityLabel` on that tab alone.
- **Product cards are intentionally not `role="button"` on web.** On web a
  `TouchableOpacity` with `accessibilityRole="button"` becomes a real
  `<button>`, and the card's favourite + Ajouter buttons sit *inside* it —
  invalid HTML that React reports as a hydration error. `HomeScreen.js` sets
  `accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}` so native
  keeps button semantics (plus its `accessibilityActions`) and web gets valid
  markup. Don't "restore" that role without restructuring the card.
- **The cart persists via AsyncStorage → localStorage.** A fresh Playwright
  context starts empty, so `cart` flow counts are reproducible; a real browser
  you reused will not be.
- **Killing the server needs the process tree.** `expo` spawns Metro as a
  child; plain `kill` orphans it, leaving something that still answers 200 on
  `/` but never serves a working bundle. The driver uses `taskkill /T` on
  Windows.

## Baseline

A full run is currently **green: exit 0, zero console errors, 7 screenshots.**
Treat any error as a regression.

(It was not always: product cards used to nest `<button>` inside `<button>`,
logging 2 React hydration errors on Accueil. Fixed in
`screens/HomeScreen.js` by making the card's `accessibilityRole` web-conditional
— see Gotchas.)

## Troubleshooting

**`browserType.launch: Executable doesn't exist … chrome-headless-shell.exe`**
— `npx playwright install chromium` downloaded the full `chromium-<rev>` build
but not the matching `chromium_headless_shell-<rev>` (DNS failure to
`cdn.playwright.dev`). The driver already falls back to the full build
automatically and logs `headless shell missing; falling back to …`. Nothing to do.

**`dev server did not come up on 8090 within 180s`** — something else took the
port, or an earlier crash orphaned Metro. Check and kill:

```powershell
Get-NetTCPConnection -LocalPort 8090 -State Listen | ForEach-Object { taskkill /PID $_.OwningProcess /F /T }
```

**`waiting for locator('[role="tab"]') to be visible` times out at 180s while
the server reports ready** — an orphaned Metro is answering 200 on `/` but
serving a broken bundle. Kill it with the command above and re-run.

**Expo warns `expo@54.0.33 - expected version: ~54.0.36`** — harmless; the app
bundles and runs. Left alone deliberately.
