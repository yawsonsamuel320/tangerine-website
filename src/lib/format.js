export const SITE_URL = "https://tangerineshopper.com";

export const PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.intelegance.tangerine";
export const APP_STORE_URL =
  "https://apps.apple.com/us/app/tangerine-market-to-doorstep/id6753591027";
export const WHATSAPP_URL = "https://wa.me/233572954845";
export const INSTAGRAM_URL = "https://instagram.com/thetangerineshopper";
export const SNAPCHAT_URL = "https://snapchat.com/add/tangerine_shop";

// Page URLs. Every page is pre-rendered as {path}/index.html, which GitHub
// Pages serves at the path WITH a trailing slash (without one it redirects),
// so links and canonical URLs all end in "/".
export const links = {
  home: "/",
  products: "/products/",
  shops: "/shops/",
  markets: "/markets/",
  vendors: "/vendors/",
  download: "/download/",
  cart: "/cart/",
  search: (q) => `/products/?q=${encodeURIComponent(q)}`,
  market: (id) => `/markets/${encodeURIComponent(id)}/`,
  shop: (id) => `/shops/${encodeURIComponent(id)}/`,
  product: (shopId, id) =>
    `/products/${encodeURIComponent(shopId)}/${encodeURIComponent(id)}/`,
  category: (slug) => `/category/${slug}/`,
};

const cedi = new Intl.NumberFormat("en-GH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const money = (n) => `GH₵${cedi.format(Number(n) || 0)}`;

export const weightLabel = (w) =>
  w && w.value ? `${Number(w.value).toLocaleString("en-GH")}${w.unit ? ` ${w.unit}` : ""}` : "";

export const isAndroid = () => /android/i.test(navigator.userAgent || "");
export const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent || "") ||
  // iPadOS reports itself as a Mac with touch
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const isMobile = () => isAndroid() || isIOS();

export const storeUrl = () => (isIOS() ? APP_STORE_URL : PLAY_URL);

export const initials = (name) =>
  String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
