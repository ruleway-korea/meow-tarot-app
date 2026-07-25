/**
 * strict-compare.mjs
 * Full-page screenshot comparison: Web(localhost:3000) vs Expo(localhost:8081)
 * Captures viewport + full scroll for every key screen
 */
import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const WEB = "http://localhost:3001/ko";
const EXPO = "http://localhost:8081";
const OUT = path.join(process.cwd(), "scripts", "screenshots");

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const SCREENS = [
  { name: "01-home",       web: "/",             expo: "/",            scroll: true },
  { name: "02-encyclopedia", web: "/encyclopedia", expo: "/encyclopedia", scroll: false },
  { name: "03-talisman",   web: "/talisman",     expo: "/talisman",    scroll: false },
  { name: "04-my",         web: "/my",           expo: "/my",          scroll: false },
  { name: "05-reading",    web: "/reading/chat", expo: "/reading/theme", scroll: false },
];

async function captureScreen(page, url, filename) {
  await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: filename, fullPage: true });
  console.log(`  ✓ ${path.basename(filename)}`);
}

async function captureScrolled(page, url, filenameTop, filenameBottom) {
  await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(2500);
  // Top viewport
  await page.screenshot({ path: filenameTop, fullPage: false });
  // Scroll to bottom
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  await page.screenshot({ path: filenameBottom, fullPage: false });
  console.log(`  ✓ ${path.basename(filenameTop)} + bottom`);
}

(async () => {
  const browser = await chromium.launch({ headless: true });

  for (const screen of SCREENS) {
    console.log(`\n📸 ${screen.name}`);

    // ── Web ──
    const webPage = await browser.newPage();
    await webPage.setViewportSize({ width: 390, height: 844 });
    if (screen.scroll) {
      await captureScrolled(
        webPage,
        `${WEB}${screen.web}`,
        path.join(OUT, `${screen.name}-web-top.png`),
        path.join(OUT, `${screen.name}-web-bottom.png`)
      );
    } else {
      await captureScreen(webPage, `${WEB}${screen.web}`, path.join(OUT, `${screen.name}-web.png`));
    }
    await webPage.close();

    // ── Expo ──
    const expoPage = await browser.newPage();
    await expoPage.setViewportSize({ width: 390, height: 844 });
    if (screen.scroll) {
      await captureScrolled(
        expoPage,
        `${EXPO}${screen.expo}`,
        path.join(OUT, `${screen.name}-expo-top.png`),
        path.join(OUT, `${screen.name}-expo-bottom.png`)
      );
    } else {
      await captureScreen(expoPage, `${EXPO}${screen.expo}`, path.join(OUT, `${screen.name}-expo.png`));
    }
    await expoPage.close();
  }

  await browser.close();
  console.log(`\n✅ All screenshots saved to: ${OUT}`);
})();
