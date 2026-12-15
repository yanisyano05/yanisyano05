// Rend le bandeau hero en PNG, variante claire et variante sombre.
// deviceScaleFactor 2 : GitHub affiche le README autour de 860 px de large,
// un rendu 2x reste net sur ecran HiDPI sans peser trop lourd.
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ici = dirname(fileURLToPath(import.meta.url));
const page_html = "file:///" + join(ici, "hero.html").replace(/\\/g, "/");

// CHROMIUM permet de pointer un binaire deja present plutot que de laisser
// Playwright en reclamer un qu'il faudrait telecharger. Utile quand le paquet
// installe exige un numero de build plus recent que celui du poste : un build
// anterieur rend ces captures a l'identique.
//   CHROMIUM=".../chromium-1228/chrome-win64/chrome.exe" node rendu.mjs
const navigateur = await chromium.launch(
  process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {},
);
const page = await navigateur.newPage({
  viewport: { width: 1280, height: 400 },
  deviceScaleFactor: 2,
});

for (const theme of ["light", "dark"]) {
  await page.goto(page_html, { waitUntil: "networkidle" });
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  // Sans cette attente les polices Google ne sont pas encore appliquees et le
  // titre se rend en police systeme : chasse et graisse fausses.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const sortie = join(ici, `hero-${theme}.png`);
  await page.locator(".bloc").screenshot({ path: sortie });
  console.log(`${theme} -> ${sortie}`);
}

await navigateur.close();
