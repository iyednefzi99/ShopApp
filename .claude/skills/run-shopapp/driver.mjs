#!/usr/bin/env node
/**
 * ShopApp run driver.
 *
 * Boots the Expo *web* target, drives it with Playwright, writes screenshots,
 * and fails loudly on any JS/console error. This is the agent path — there is
 * no way to drive the native iOS/Android targets headlessly here.
 *
 *   node .claude/skills/run-shopapp/driver.mjs             # all flows
 *   node .claude/skills/run-shopapp/driver.mjs tabs        # one flow
 *   node .claude/skills/run-shopapp/driver.mjs --port 8099
 *   node .claude/skills/run-shopapp/driver.mjs --keep      # leave server up
 *
 * Flows: tabs | product | cart
 */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(HERE, '..', '..', '..');

const argv = process.argv.slice(2);
const arg = (flag, dflt) => {
  const i = argv.indexOf(flag);
  return i === -1 ? dflt : argv[i + 1];
};
// Default 8090, not Expo's 8081: Docker Desktop's wslrelay squats on 8081 and
// `expo start` then blocks on an interactive "use another port?" prompt.
const PORT = Number(arg('--port', process.env.SHOPAPP_PORT || 8090));
const OUT = path.resolve(arg('--out', path.join(PROJECT, 'screenshots')));
const KEEP = argv.includes('--keep');
// Flags that take a value: skip both the flag and its argument, otherwise the
// value (e.g. an --out path) gets mistaken for a flow name and nothing runs.
const VALUE_FLAGS = new Set(['--port', '--out']);
const FLOWS = argv.filter((a, i) => {
  if (a.startsWith('--')) return false;
  if (i > 0 && VALUE_FLAGS.has(argv[i - 1])) return false;
  return true;
});
const URL = `http://localhost:${PORT}`;

const wanted = (f) => FLOWS.length === 0 || FLOWS.includes(f);
const log = (...a) => console.log(...a);

/**
 * Playwright's default headless mode wants a `chromium_headless_shell-<rev>`
 * build. If cdn.playwright.dev was unreachable during `playwright install`
 * that build is missing while the full `chromium-<rev>` build is present, so
 * fall back to the full browser rather than dying.
 */
function findChromeFallback() {
  const roots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'ms-playwright'),
    path.join(os.homedir(), '.cache', 'ms-playwright'),
    path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
  ].filter(Boolean);

  const candidates = [];
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    for (const dir of fs.readdirSync(root)) {
      if (!/^chromium-\d+$/.test(dir)) continue;
      const rev = Number(dir.split('-')[1]);
      for (const rel of [
        ['chrome-win64', 'chrome.exe'],
        ['chrome-linux', 'chrome'],
        ['chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'],
      ]) {
        const exe = path.join(root, dir, ...rel);
        if (fs.existsSync(exe)) candidates.push({ rev, exe });
      }
    }
  }
  candidates.sort((a, b) => b.rev - a.rev);
  return candidates[0]?.exe;
}

async function launchBrowser() {
  try {
    return await chromium.launch();
  } catch (e) {
    const exe = findChromeFallback();
    if (!exe) throw e;
    log(`headless shell missing; falling back to ${exe}`);
    return await chromium.launch({ executablePath: exe });
  }
}

const isUp = async () => {
  try {
    const r = await fetch(URL, { signal: AbortSignal.timeout(3000) });
    return r.ok;
  } catch {
    return false;
  }
};

async function startServer() {
  if (await isUp()) {
    log(`dev server already up on ${PORT}`);
    return null;
  }
  log(`starting expo web on ${PORT} ...`);
  const proc = spawn(
    'npx',
    ['expo', 'start', '--web', '--port', String(PORT)],
    {
      cwd: PROJECT,
      shell: true, // required for npx.cmd resolution on Windows
      // CI=1 keeps Metro non-interactive: without it a busy port turns into a
      // blocking prompt. BROWSER=none stops it opening a real browser window.
      env: { ...process.env, CI: '1', BROWSER: 'none' },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );
  proc.stdout.on('data', (d) => process.env.SHOPAPP_VERBOSE && process.stdout.write(d));
  proc.stderr.on('data', (d) => process.env.SHOPAPP_VERBOSE && process.stderr.write(d));

  for (let i = 0; i < 180; i++) {
    if (await isUp()) {
      log('dev server ready');
      return proc;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  proc.kill();
  throw new Error(`dev server did not come up on ${PORT} within 180s`);
}

// Tab labels are prefixed with the Ionicons glyph (a private-use codepoint that
// survives .trim()), so every tab match has to be a substring test.
const tabIndex = (names, want) =>
  names.findIndex((n) => n.toLowerCase().includes(want.toLowerCase()));

function stopServer(server) {
  if (!server) return;
  if (KEEP) {
    log(`dev server left running on ${URL} (pid ${server.pid})`);
    return;
  }
  // expo spawns Metro as a child; on Windows only taskkill /T reaps the tree.
  // Skipping this on a crash leaves a half-dead server that still answers 200
  // on / but never serves a working bundle, which looks like a hung app.
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(server.pid), '/f', '/t'], { stdio: 'ignore' });
  } else {
    server.kill();
  }
  log('dev server stopped');
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await startServer();
  try {
    await drive();
  } finally {
    stopServer(server);
  }
}

async function drive() {
  const browser = await launchBrowser();
  const page = await browser.newPage({
    viewport: { width: 414, height: 896 },
    deviceScaleFactor: 2,
    // The hero rotates ['tendance','uniques','élégants','abordables'] behind an
    // opacity fade, so screenshots caught mid-transition show a washed-out word
    // and look like a contrast bug. HeroSection honours reduce-motion, and
    // react-native-web maps this media query onto AccessibilityInfo, so this
    // pins the hero and makes every screenshot deterministic.
    reducedMotion: 'reduce',
  });

  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push('[console] ' + m.text()));
  page.on('pageerror', (e) => errors.push('[pageerror] ' + e.message));

  const shot = async (name) => {
    const f = path.join(OUT, name + '.png');
    await page.screenshot({ path: f });
    log('shot: ' + f);
  };

  log(`navigating to ${URL} ...`);
  await page.goto(URL, { waitUntil: 'load', timeout: 180000 });
  // Metro serves the HTML shell instantly and the bundle boots after; the tab
  // bar is the first proof that React actually mounted.
  await page.waitForSelector('[role="tab"]', { timeout: 180000 });
  await page.waitForTimeout(2500);

  const tabs = await page.locator('[role="tab"]').all();
  const names = [];
  for (const t of tabs) {
    names.push(((await t.getAttribute('aria-label')) || (await t.innerText())).replace(/\s+/g, ' ').trim());
  }
  log('tabs: ' + JSON.stringify(names));

  const goTab = async (want) => {
    const i = tabIndex(names, want);
    if (i === -1) throw new Error('tab not found: ' + want);
    await tabs[i].click();
    await page.waitForTimeout(1600);
  };

  if (wanted('tabs')) {
    await shot('01-accueil');
    for (const [n, t] of [['02', 'Categories'], ['03', 'Panier'], ['04', 'Profil']]) {
      await goTab(t);
      await shot(`${n}-${t.toLowerCase()}`);
    }
    await goTab('Accueil');
  }

  // Product cards carry aria-label "<nom>, <prix> euros, <cat>" but are NOT
  // role=button on web (that role is dropped to avoid nesting the favourite /
  // Ajouter buttons inside a button), so match the label, not the role.
  // react-navigation keeps inactive tab screens MOUNTED (just hidden), so a
  // bare .first() can resolve to a control on a background screen and hang
  // forever waiting for it to become visible. Always scope with visible=true.
  const visible = (l) => l.locator('visible=true');

  if (wanted('product')) {
    const card = visible(page.locator('[aria-label*=" euros,"]')).first();
    await card.waitFor({ timeout: 20000 });
    log('opening product: ' + (await card.getAttribute('aria-label')));
    // Click the image band near the top: the card's own "Ajouter" button is a
    // nested <button> and a centre click would land on it instead.
    await card.click({ position: { x: 60, y: 40 } });
    await page.waitForTimeout(2200);
    await shot('05-product-detail');
    await goTab('Accueil');
  }

  if (wanted('cart')) {
    const add = visible(page.getByRole('button', { name: /^Ajouter .+ au panier$/ })).first();
    await add.waitFor({ timeout: 20000 });
    log('adding to cart: ' + (await add.getAttribute('aria-label')));
    await add.click();
    await page.waitForTimeout(1400);
    await shot('06-toast-added');
    await goTab('Panier');
    await shot('07-panier-rempli');
  }

  if (wanted('checkout')) {
    // Depends on the cart flow having added something: with an empty cart the
    // Panier tab renders the empty state and there is no "Passer commande".
    await goTab('Panier');
    const order = visible(page.getByRole('button', { name: /Passer commande/ })).first();
    if (await order.count()) {
      await order.click();
      await page.waitForTimeout(2000);
      await shot('08-checkout');
    } else {
      log('skipping checkout: cart is empty (run the `cart` flow first)');
    }
  }

  if (wanted('profile')) {
    // Pressing the already-active tab pops its stack back to the root, which
    // is how we get out of each sub-screen without hunting for a back button.
    const rows = [
      ['09-edit-profile', /^Modifier le profil/],
      ['10-orders', /^Mes commandes/],
      ['11-favorites', /^Mes favoris/],
      ['12-payment', /^Moyens de paiement/],
      ['13-addresses', /^Adresses de livraison/],
      ['14-settings', /^Paramètres$/],
    ];
    for (const [name, rx] of rows) {
      await goTab('Profil');
      const row = visible(page.getByRole('button', { name: rx })).first();
      await row.waitFor({ timeout: 15000 });
      await row.click();
      await page.waitForTimeout(1600);
      await shot(name);
    }
    await goTab('Profil');
  }

  log(`\n=== JS ERRORS (${errors.length}) ===`);
  errors.slice(0, 25).forEach((e) => log(e));

  await browser.close();
  if (errors.length) process.exitCode = 1;
  else log('OK');
}

main().catch((e) => {
  console.error('DRIVER FAILED: ' + e.message);
  process.exit(1);
});
