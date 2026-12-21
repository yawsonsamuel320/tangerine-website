// Reads the public catalogue (markets, active shops and their listings)
// from Firestore's REST API and trims it to what the website shows.
//
// These collections are public-read in the app's firestore.rules, so the
// web API key is all that's needed. Shop emails and phone numbers are left
// out on purpose: the website never shows them.

const PROJECT = "makola-aff4c";
const API_KEY = "AIzaSyBHg_6WthosffMp5aAz5pCdpqM3jEerwq8";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

// ---------- Firestore REST value decoding ----------

function decode(v) {
  if (v == null) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("geoPointValue" in v)
    return { lat: v.geoPointValue.latitude, lng: v.geoPointValue.longitude };
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(decode);
  if ("mapValue" in v) return decodeFields(v.mapValue.fields || {});
  if ("referenceValue" in v) return v.referenceValue;
  return null;
}

function decodeFields(fields) {
  const out = {};
  for (const [k, v] of Object.entries(fields)) out[k] = decode(v);
  return out;
}

async function getJson(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

async function listCollection(name) {
  const docs = [];
  let pageToken = "";
  do {
    const url = `${BASE}/${name}?pageSize=300&key=${API_KEY}${
      pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""
    }`;
    const page = await getJson(url);
    docs.push(...(page.documents || []));
    pageToken = page.nextPageToken || "";
  } while (pageToken);
  return docs;
}

async function collectionGroup(name) {
  const rows = await getJson(`${BASE}:runQuery?key=${API_KEY}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      structuredQuery: { from: [{ collectionId: name, allDescendants: true }] },
    }),
  });
  return rows.filter((r) => r.document).map((r) => r.document);
}

const idOf = (doc) => doc.name.split("/").pop();

// ---------- Forgiving parsers (same rules as the app) ----------

const num = (v) => {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).trim());
  return Number.isFinite(n) ? n : null;
};

const str = (v) => (v == null ? "" : String(v).trim());

const DAY_PREFIXES = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

// Accepts [1, 3, 6], ["1", "3"], ["Monday", "wed"] or "Mon, Wed, Sat".
function parseDays(raw) {
  const items = Array.isArray(raw)
    ? raw
    : typeof raw === "string"
      ? raw.split(",")
      : [];
  const days = new Set();
  for (const item of items) {
    const n = num(item);
    if (n != null && n >= 1 && n <= 7) {
      days.add(n);
      continue;
    }
    const t = str(item).toLowerCase();
    if (t.length < 3) continue;
    const i = DAY_PREFIXES.indexOf(t.slice(0, 3));
    if (i !== -1) days.add(i + 1);
  }
  return [...days].sort((a, b) => a - b);
}

function address(v) {
  if (!v) return "";
  if (typeof v === "string") return v.trim();
  if (typeof v === "object") {
    return str(v.formatted || v.formattedAddress || v.description ||
      [v.street, v.area, v.city].filter(Boolean).join(", "));
  }
  return "";
}

export function slugify(s) {
  return str(s)
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------- The catalogue ----------

export async function fetchCatalog() {
  const [marketDocs, shopDocs, listingDocs] = await Promise.all([
    listCollection("markets"),
    listCollection("shops"),
    collectionGroup("listings"),
  ]);

  const markets = marketDocs.map((doc) => {
    const d = decodeFields(doc.fields || {});
    const type = str(d.type) || "Market";
    const isMall = type.toLowerCase() === "mall";
    const days = parseDays(d.deliveryDays);
    return {
      id: idOf(doc),
      name: str(d.name) || "Market",
      type: isMall ? "Mall" : "Market",
      isMall,
      bannerUrl: str(d.bannerUrl) || null,
      logoUrl: str(d.logoUrl) || null,
      address: address(d.address),
      rating: num(d.rating),
      ratingCount: num(d.ratingCount) || 0,
      // The app falls back to Mon, Wed, Sat when none are set.
      deliveryDays: isMall ? [] : days.length ? days : [1, 3, 6],
      cutoffHour: num(d.orderCutoffHour) ?? 12,
    };
  });
  const marketIds = new Set(markets.map((m) => m.id));

  const shops = shopDocs
    .map((doc) => ({ id: idOf(doc), d: decodeFields(doc.fields || {}) }))
    .filter(({ d }) => d.isActive === true)
    .map(({ id, d }) => ({
      id,
      name: str(d.businessName || d.name),
      category: str(d.category),
      bannerUrl: str(d.bannerUrl) || null,
      logoUrl: str(d.logoUrl) || null,
      marketId: marketIds.has(str(d.marketId)) ? str(d.marketId) : null,
      address: address(d.address),
      about: str(d.about),
      rating: num(d.rating),
      ratingCount: num(d.ratingCount) || 0,
      prepTimeMins: num(d.prepTimeMins) ?? 30,
      hours: Array.isArray(d.hours)
        ? d.hours
            .filter((h) => h && typeof h === "object")
            .map((h) => ({
              day: str(h.day).toLowerCase(),
              isOpen: h.isOpen === true,
              open: str(h.open) || "00:00",
              close: str(h.close) || "00:00",
            }))
        : [],
    }))
    .filter((s) => s.name);
  const shopIds = new Set(shops.map((s) => s.id));

  const products = [];
  for (const doc of listingDocs) {
    // Only shops/{shopId}/listings/{id}, under a shop that is live.
    const parts = doc.name.split("/");
    const shopId = parts[parts.length - 3];
    if (parts[parts.length - 4] !== "shops" || !shopIds.has(shopId)) continue;

    const d = decodeFields(doc.fields || {});
    const price = num(d.price);
    const name = str(d.name);
    if (!name || !(price > 0)) continue;

    const w = d.weight && typeof d.weight === "object" ? d.weight : null;
    const variantItems =
      d.variants && Array.isArray(d.variants.items) ? d.variants.items : [];

    products.push({
      id: idOf(doc),
      shopId,
      name,
      description: str(d.description),
      imageUrl: str(d.imageUrl) || null,
      price,
      typicalPrice: num(d.typicalPrice) > price ? num(d.typicalPrice) : null,
      category: str(d.productType) || "Other",
      weight:
        w && num(w.value) ? { value: num(w.value), unit: str(w.unit) } : null,
      variants: variantItems
        .map((v) => str(v && v.name))
        .filter(Boolean),
      isPopular: d.isPopular === true,
      isOutOfStock: d.isOutOfStock === true || d.isAvailable === false,
      noProcessingFee: d.noProcessingFee === true,
      productGroupId: str(d.productGroupId) || null,
    });
  }

  products.sort((a, b) => a.name.localeCompare(b.name));
  shops.sort((a, b) => a.name.localeCompare(b.name));
  markets.sort((a, b) => a.name.localeCompare(b.name));

  return {
    generatedAt: new Date().toISOString(),
    markets,
    shops,
    products,
  };
}
