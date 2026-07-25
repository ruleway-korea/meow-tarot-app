/**
 * 모든 화면 캡처 - 뷰포트 + 풀페이지 둘 다
 * Web: https://meowtarot.app/ko | Expo: http://localhost:8081
 */
import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "../screenshots/compare");

const WEB_BASE = "https://meowtarot.app/ko";
const EXPO_BASE = "http://localhost:8081";
const VIEWPORT = { width: 412, height: 915 };

const SCREENS = [
  { name: "01-home",        web: "/",                expo: "/" },
  { name: "02-encyclopedia",web: "/encyclopedia",    expo: "/encyclopedia" },
  { name: "03-reading",     web: "/reading/chat",    expo: "/reading/theme" },
  { name: "04-talisman",    web: "/talisman",        expo: "/talisman" },
  { name: "05-my",          web: "/my",              expo: "/my" },
  { name: "06-login",       web: "/auth/login",      expo: "/auth/login" },
  { name: "07-pricing",     web: "/pricing",         expo: "/pricing" },
];

async function shot(page, outPath, fullPage = false) {
  await page.screenshot({ path: outPath, fullPage });
}

async function captureAll() {
  if (!existsSync(OUT_DIR)) await mkdir(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });

  for (const s of SCREENS) {
    console.log(`\n📸 ${s.name}`);

    // ── Web (viewport) ──────────────────────────────
    try {
      const pg = await browser.newPage();
      await pg.setViewportSize(VIEWPORT);
      await pg.goto(`${WEB_BASE}${s.web}`, { waitUntil: "networkidle", timeout: 15000 });
      await pg.waitForTimeout(2000);
      await shot(pg, path.join(OUT_DIR, `${s.name}-web.png`));
      await pg.close();
      console.log(`  ✅ Web`);
    } catch (e) { console.log(`  ❌ Web: ${e.message}`); }

    // ── Expo (viewport) ─────────────────────────────
    try {
      const pg = await browser.newPage();
      await pg.setViewportSize(VIEWPORT);
      await pg.goto(`${EXPO_BASE}${s.expo}`, { waitUntil: "networkidle", timeout: 15000 });
      await pg.waitForTimeout(3500);
      await shot(pg, path.join(OUT_DIR, `${s.name}-expo.png`));

      // 스크롤된 화면도 추가 캡처
      await pg.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await pg.waitForTimeout(500);
      await shot(pg, path.join(OUT_DIR, `${s.name}-expo-bottom.png`));
      await pg.close();
      console.log(`  ✅ Expo`);
    } catch (e) { console.log(`  ❌ Expo: ${e.message}`); }
  }

  await browser.close();
  console.log(`\n✨ Done → ${OUT_DIR}`);
}

captureAll().catch(console.error);
