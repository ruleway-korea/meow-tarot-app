/**
 * 양쪽 앱 화면을 캡처하는 스크립트
 * - 원본 웹: https://meowtarot.app/ko
 * - Expo 웹: http://localhost:8081
 */
import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "../screenshots");

const WEB_BASE = "https://meowtarot.app/ko";
const EXPO_BASE = "http://localhost:8081";

// 캡처할 화면 목록
const SCREENS = [
  { name: "01-home", web: "/", expo: "/" },
  { name: "02-encyclopedia", web: "/encyclopedia", expo: "/encyclopedia" },
  { name: "03-reading-theme", web: "/reading/chat", expo: "/reading/theme" },
  { name: "04-talisman", web: "/talisman", expo: "/talisman" },
  { name: "05-my", web: "/my", expo: "/my" },
  { name: "06-login", web: "/auth/login", expo: "/auth/login" },
  { name: "07-pricing", web: "/pricing", expo: "/pricing" },
];

// Samsung Galaxy S20 Ultra viewport
const VIEWPORT = { width: 412, height: 915 };

async function captureScreens() {
  if (!existsSync(OUT_DIR)) {
    await mkdir(OUT_DIR, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });

  for (const screen of SCREENS) {
    console.log(`\n📸 Capturing: ${screen.name}`);

    // --- 원본 웹 ---
    try {
      const webPage = await browser.newPage();
      await webPage.setViewportSize(VIEWPORT);
      await webPage.goto(`${WEB_BASE}${screen.web}`, {
        waitUntil: "networkidle",
        timeout: 15000,
      });
      await webPage.waitForTimeout(1500);
      const webPath = path.join(OUT_DIR, `${screen.name}-web.png`);
      await webPage.screenshot({ path: webPath, fullPage: false });
      await webPage.close();
      console.log(`  ✅ Web  → ${webPath}`);
    } catch (e) {
      console.log(`  ❌ Web  → ${e.message}`);
    }

    // --- Expo 웹 ---
    try {
      const expoPage = await browser.newPage();
      await expoPage.setViewportSize(VIEWPORT);
      await expoPage.goto(`${EXPO_BASE}${screen.expo}`, {
        waitUntil: "networkidle",
        timeout: 15000,
      });
      await expoPage.waitForTimeout(3000);
      const expoPath = path.join(OUT_DIR, `${screen.name}-expo.png`);
      await expoPage.screenshot({ path: expoPath, fullPage: false });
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
