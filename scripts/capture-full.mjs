/**
 * 풀스크롤 화면 캡처 스크립트 (fullPage: true)
 * - 원본 웹: https://meowtarot.app/ko
 * - Expo 웹: http://localhost:8081
 */
import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "../screenshots/full");

const WEB_BASE = "https://meowtarot.app/ko";
const EXPO_BASE = "http://localhost:8081";

const SCREENS = [
  { name: "01-home", web: "/", expo: "/" },
  { name: "02-encyclopedia", web: "/encyclopedia", expo: "/encyclopedia" },
  { name: "03-reading-theme", web: "/reading/chat", expo: "/reading/theme" },
  { name: "04-talisman", web: "/talisman", expo: "/talisman" },
  { name: "05-my", web: "/my", expo: "/my" },
  { name: "06-login", web: "/auth/login", expo: "/auth/login" },
  { name: "07-pricing", web: "/pricing", expo: "/pricing" },
];

const VIEWPORT = { width: 412, height: 915 };

async function captureScreens() {
  if (!existsSync(OUT_DIR)) {
    await mkdir(OUT_DIR, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });

  for (const screen of SCREENS) {
    console.log(`\n📸 Capturing full: ${screen.name}`);

    // --- 원본 웹 (full page) ---
    try {
      const webPage = await browser.newPage();
      await webPage.setViewportSize(VIEWPORT);
      await webPage.goto(`${WEB_BASE}${screen.web}`, {
        waitUntil: "networkidle",
        timeout: 15000,
      });
      await webPage.waitForTimeout(1500);
      const webPath = path.join(OUT_DIR, `${screen.name}-web.png`);
      await webPage.screenshot({ path: webPath, fullPage: true });
      await webPage.close();
      console.log(`  ✅ Web  → ${webPath}`);
    } catch (e) {
      console.log(`  ❌ Web  → ${e.message}`);
    }

    // --- Expo 웹 (full page) ---
    try {
      const expoPage = await browser.newPage();
      await expoPage.setViewportSize(VIEWPORT);
      await expoPage.goto(`${EXPO_BASE}${screen.expo}`, {
        waitUntil: "networkidle",
        timeout: 15000,
      });
      await expoPage.waitForTimeout(3000);
      const expoPath = path.join(OUT_DIR, `${screen.name}-expo.png`);
      await expoPage.screenshot({ path: expoPath, fullPage: true });
      await expoPage.close();
      console.log(`  ✅ Expo → ${expoPath}`);
    } catch (e) {
      console.log(`  ❌ Expo → ${e.message}`);
    }
  }

  await browser.close();
  console.log(`\n✨ Done! Screenshots saved to: ${OUT_DIR}`);
}

captureScreens().catch(console.error);
