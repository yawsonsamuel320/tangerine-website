// `npm start` helper: writes public/catalog.json so the dev server has
// the same data the production build ships. Not committed (see .gitignore).
import { writeFile } from "node:fs/promises";
import { fetchCatalog } from "./catalog.mjs";

try {
  const catalog = await fetchCatalog();
  await writeFile(
    new URL("../public/catalog.json", import.meta.url),
    JSON.stringify(catalog)
  );
  console.log(
    `catalog.json: ${catalog.markets.length} markets, ${catalog.shops.length} shops, ${catalog.products.length} products`
  );
} catch (e) {
  console.warn("Could not fetch the catalogue for dev:", e.message);
}
