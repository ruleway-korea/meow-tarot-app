/**
 * 싱크로율 체크 — 웹(3000) vs Expo(8081) 전체 화면 비교 스크린샷
 */
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "../screenshots/syncro");
mkdirSync(OUT, { recursive: true });

const WEB  = "http://localhost:3000";
const EXPO = "http://localhost:8081";

const SCREENS = [
  { name: "01-home",        web: "/",              expo: "/"              },
  { name: "02-encyclopedia",web: "/encyclopedia",  expo: "/encyclopedia"  },
  { name: "03-talisman",    web: "/talisman",      expo: "/talisman"      },
  { name: "04-my",          web: "/my",            expo: "/my"            },
  { name: "05-theme",       web: "/reading/theme", expo: "/reading/theme" },
];

async function capture(page, url, filePath, scrollY = 0) {
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 15000 });
    await page.waitForTimeout(1500);
    if (scrollY > 0) await page.evaluate(y => window.scrollTo(0, y), scrollY);
    await page.waitForTimeout(500);
    await page.screenshot({ path: filePath, fullPage: false });
    console.log("  ✓", filePath.split("\\").pop());
  } catch (e) {
    console.log("  ✗", url, e.message.slice(0, 60));
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });

  const webCtx  = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const expoCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });

  const webPage  = await webCtx.newPage();
  const expoPage = await expoCtx.newPage();

  for (const s of SCREENS) {
    console.log(`\n📸 ${s.name}`);
    await capture(webPage,  WEB  + s.web,  join(OUT, `${s.name}-web.png`));
    await capture(expoPage, EXPO + s.expo, join(OUT, `${s.name}-expo.png`));

    // 홈 화면은 스크롤 버전도 캡처
    if (s.name === "01-home") {
      await capture(webPage,  WEB  + s.web,  join(OUT, `${s.name}-web-scroll.png`),  600);
      await capture(expoPage, EXPO + s.expo, join(OUT, `${s.name}-expo-scroll.png`), 600);
    }
  }

  await browser.close();
  console.log(`\n✅ 완료! screenshots/syncro/ 에서 확인하세요.`);
})();
