import { useEffect, useState } from "react";

// The catalogue is a snapshot written at build time (scripts/prerender.mjs,
// rebuilt on a schedule by the deploy workflow), served as /catalog.json.
// Browsers never read Firestore for browsing. Prices here can be a few
// hours old, which is safe: the server reprices every item at checkout.

let cached = null;
let pending = null;

export function slugify(s) {
  return String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function index(raw) {
  const markets = raw.markets || [];
  const shops = raw.shops || [];
  const products = raw.products || [];

  const marketById = new Map(markets.map((m) => [m.id, m]));
  const shopById = new Map(shops.map((s) => [s.id, s]));
  const productsByShop = new Map();
  const categoryMap = new Map();

  for (const p of products) {
    p.slug = slugify(p.category);
    if (!productsByShop.has(p.shopId)) productsByShop.set(p.shopId, []);
    productsByShop.get(p.shopId).push(p);

    let c = categoryMap.get(p.slug);
    if (!c) {
      c = { slug: p.slug, name: p.category, count: 0, imageUrl: null };
      categoryMap.set(p.slug, c);
    }
    c.count += 1;
    if (!c.imageUrl && p.imageUrl && !p.isOutOfStock) c.imageUrl = p.imageUrl;
  }

  const categories = [...categoryMap.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );

  return {
    generatedAt: raw.generatedAt,
    markets,
    shops,
    products,
    categories,
    market: (id) => marketById.get(id) || null,
    shop: (id) => shopById.get(id) || null,
    product: (shopId, id) =>
      (productsByShop.get(shopId) || []).find((p) => p.id === id) || null,
    productsOf: (shopId) => productsByShop.get(shopId) || [],
    shopsIn: (marketId) => shops.filter((s) => s.marketId === marketId),
    category: (slug) => categoryMap.get(slug) || null,
  };
}

export function loadCatalog() {
  if (cached) return Promise.resolve(cached);
  if (!pending) {
    pending = fetch("/catalog.json")
      .then((r) => {
        if (!r.ok) throw new Error(`catalog ${r.status}`);
        return r.json();
      })
      .then((raw) => (cached = index(raw)))
      .catch((e) => {
        pending = null;
        throw e;
      });
  }
  return pending;
}

/** { catalog, error, retry }. catalog is null while loading. */
export function useCatalog() {
  const [catalog, setCatalog] = useState(cached);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cached) return;
    let alive = true;
    loadCatalog().then(
      (c) => alive && setCatalog(c),
      (e) => alive && setError(e)
    );
    return () => {
      alive = false;
    };
  }, [attempt]);

  return {
    catalog,
    error,
    retry: () => {
      setError(null);
      setAttempt((a) => a + 1);
    },
  };
}

// ---------- Search (same idea as the app: every word must match) ----------

const normalize = (s) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export function searchProducts(catalog, query) {
  const tokens = normalize(query).split(" ").filter(Boolean);
  if (!tokens.length) return catalog.products;

  const scored = [];
  for (const p of catalog.products) {
    const shop = catalog.shop(p.shopId);
    const market = shop?.marketId ? catalog.market(shop.marketId) : null;
    const nameWords = normalize(p.name).split(" ");
    const restWords = normalize(
      [p.category, p.description, shop?.name, shop?.category, market?.name].join(" ")
    ).split(" ");
    let score = 0;
    let all = true;
    // A word matches from its start: "rice" finds "Rice" and "rices",
    // not "price".
    for (const t of tokens) {
      if (nameWords.includes(t)) score += 3;
      else if (nameWords.some((w) => w.startsWith(t))) score += 2;
      else if (restWords.some((w) => w.startsWith(t))) score += 1;
      else {
        all = false;
        break;
      }
    }
    if (all) scored.push([score, p]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map(([, p]) => p);
}

// ---------- Opening hours ----------

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const toMin = (hhmm) => {
  const [h, m] = String(hhmm).split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

export function isOpenNow(shop, at = new Date()) {
  if (!shop?.hours?.length) return true; // no hours saved: treated as open
  const day = DAYS[(at.getDay() + 6) % 7];
  const h = shop.hours.find((x) => x.day === day);
  if (!h || !h.isOpen) return false;
  const cur = at.getHours() * 60 + at.getMinutes();
  const open = toMin(h.open);
  const close = toMin(h.close);
  if (close <= open) return cur >= open || cur < close;
  return cur >= open && cur < close;
}

export function formatTime(hhmm) {
  const m = toMin(hhmm);
  const h24 = Math.floor(m / 60);
  const min = String(m % 60).padStart(2, "0");
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${min} ${h24 >= 12 ? "pm" : "am"}`;
}

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
