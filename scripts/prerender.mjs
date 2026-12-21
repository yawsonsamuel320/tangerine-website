// Runs after `react-scripts build`.
//
// 1. Fetches the catalogue and writes build/catalog.json (what the site
//    reads in the browser).
// 2. Writes a real HTML page for every URL (home, lists, each market, shop,
//    product and category) with its own title, description, canonical URL,
//    structured data and crawlable content. React replaces that content when
//    it starts, so visitors see the full app; search engines and link
//    previews get a complete page without running JavaScript.
// 3. Writes sitemap.xml and robots.txt.
//
// Titles and descriptions here must match the ones the pages set with
// useSeo (src/pages/*), so Google sees the same before and after JS.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchCatalog, slugify } from "./catalog.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BUILD = join(ROOT, "build");
const SITE = "https://tangerineshopper.com";
const OG_IMAGE = `${SITE}/tangerine-og.jpg`;
const LOGO = `${SITE}/logo512.png`;

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.intelegance.tangerine";
const APP_STORE_URL = "https://apps.apple.com/us/app/tangerine-market-to-doorstep/id6753591027";
const SOCIALS = [
  "https://instagram.com/thetangerineshopper",
  "https://snapchat.com/add/tangerine_shop",
  PLAY_URL,
  APP_STORE_URL,
];

// ---------- helpers ----------

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const cedi = new Intl.NumberFormat("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (n) => `GH₵${cedi.format(Number(n) || 0)}`;
const weightLabel = (w) =>
  w && w.value ? `${Number(w.value).toLocaleString("en-GH")}${w.unit ? ` ${w.unit}` : ""}` : "";

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const daysList = (days) => {
  const n = days.map((d) => DAY_NAMES[d - 1]);
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n.at(-1)}` : n[0];
};

const links = {
  products: "/products/",
  shops: "/shops/",
  markets: "/markets/",
  vendors: "/vendors/",
  download: "/download/",
  market: (id) => `/markets/${encodeURIComponent(id)}/`,
  shop: (id) => `/shops/${encodeURIComponent(id)}/`,
  product: (shopId, id) => `/products/${encodeURIComponent(shopId)}/${encodeURIComponent(id)}/`,
  category: (slug) => `/category/${slug}/`,
};

// JSON inside <script>: stop "</script>" from closing the tag early.
const ldScript = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

const breadcrumbLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: SITE + it.path,
  })),
});

// ---------- static page shell ----------

function nav() {
  return `<header class="site-header"><div class="container header-inner">
<a href="/" class="header-logo" aria-label="Tangerine home"><img src="/assets/images/logo/tangerine-logo.png" alt="Tangerine" width="134" height="25"></a>
<nav class="header-nav" aria-label="Browse">
<a class="header-nav-link" href="${links.products}">Products</a>
<a class="header-nav-link" href="${links.shops}">Shops</a>
<a class="header-nav-link" href="${links.markets}">Markets &amp; malls</a>
</nav>
<div class="header-actions"><a class="header-pill" href="${links.vendors}">Become a vendor</a>
<a class="btn btn-primary header-cta" href="${links.download}">Get the app</a></div>
</div></header>`;
}

function footer(cat) {
  // Mirrors src/components/Footer.js: the "Explore Tangerine" lists, then columns.
  const item = (href, name, sub) =>
    `<li><a href="${href}"><strong>${esc(name)}</strong><span>${esc(sub)}</span></a></li>`;
  const lists = [
    ["Popular categories", cat.categories.slice(0, 17).map((c) => item(links.category(c.slug), c.name, `${c.count} product${c.count === 1 ? "" : "s"}`))],
    ["Markets &amp; malls", cat.markets.map((m) => item(links.market(m.id), m.name, `${m.isMall ? "Mall" : "Market"} delivery`))],
    ["Shops", cat.shops.slice(0, 17).map((s) => item(links.shop(s.id), s.name, s.category || "Shop"))],
  ];
  return `<footer class="site-footer"><div class="container">
<section class="footer-explore"><h2 class="h2">Explore Tangerine</h2>
${lists.map(([label, items]) => `<h3 class="footer-title">${label}</h3><ul class="footer-links">${items.join("")}</ul>`).join("\n")}
</section>
<div class="footer-cols">
<div><h2 class="footer-title">Shop</h2><ul>
<li><a href="${links.products}">All products</a></li>
<li><a href="${links.shops}">Shops</a></li>
<li><a href="${links.markets}">Markets &amp; malls</a></li></ul></div>
<div><h2 class="footer-title">Sell</h2><ul>
<li><a href="${links.vendors}">Become a vendor</a></li></ul></div>
<div><h2 class="footer-title">Tangerine</h2><ul>
<li><a href="${links.download}">Download the app</a></li></ul></div>
</div></div></footer>`;
}

const productList = (cat, products) =>
  `<ul class="grid">${products
    .map((p) => {
      const shop = cat.shopById.get(p.shopId);
      return `<li class="pcard"><a class="pcard-link" href="${links.product(p.shopId, p.id)}">
<div class="pcard-media">${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.name)}" loading="lazy" style="width:100%;height:100%;object-fit:contain;padding:8%">` : ""}</div>
<div class="pcard-body"><h3 class="pcard-name">${esc(p.name)}</h3>
<p class="pcard-meta">${esc(shop?.name || "")}</p>
<p class="pcard-price"><strong>${money(p.price)}</strong></p></div></a></li>`;
    })
    .join("")}</ul>`;

const storeList = (items, hrefFn, subFn) =>
  `<ul class="grid-stores">${items
    .map(
      (s) => `<li class="scard"><a href="${hrefFn(s.id)}">
<div class="scard-media">${s.bannerUrl ? `<img src="${esc(s.bannerUrl)}" alt="${esc(s.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover">` : ""}</div>
<div class="scard-body"><h3 class="scard-name">${esc(s.name)}</h3><p class="muted">${esc(subFn(s))}</p></div></a></li>`
    )
    .join("")}</ul>`;

// ---------- pages ----------

const HOME_TITLE = "Tangerine | Groceries & market shopping delivered in Accra, Ghana";
const HOME_DESCRIPTION =
  "Shop Madina Market, Accra Mall and local shops online with Tangerine. Browse groceries, food, household items and more, then check out in the Tangerine app for doorstep delivery in Accra.";

// Same questions as the home page (src/pages/Home.js).
const FAQ = [
  ["What is Tangerine?", "Tangerine is a market-to-doorstep shopping app in Ghana. You pick items from real shops in markets like Madina Market and malls like Accra Mall, and we buy and deliver them to you."],
  ["Can I order on the website?", "You can browse every shop and product and build your cart here. To pay and track your delivery, send the cart to the Tangerine app: on your phone it opens in the app, and on a computer you scan a QR code."],
  ["Where does Tangerine deliver?", "Across Accra. Mall shops deliver as soon as your order is ready. Market shops deliver together on the market's delivery days, so one trip brings everything."],
  ["How do I sell on Tangerine?", "Download the app and sign up as a vendor from your account page. Once we've verified your shop, you add your products and start getting orders."],
];

function buildPages(cat) {
  const pages = [];
  const popular = cat.products.filter((p) => p.isPopular && !p.isOutOfStock && p.imageUrl).slice(0, 10);

  // ----- Home -----
  pages.push({
    path: "/",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    priority: "1.0",
    changefreq: "daily",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        name: "Tangerine",
        alternateName: ["Tangerine Shopper", "Tangerine Ghana", "Tangerine: Market to Doorstep"],
        url: `${SITE}/`,
        logo: LOGO,
        description: HOME_DESCRIPTION,
        areaServed: { "@type": "City", name: "Accra", containedInPlace: { "@type": "Country", name: "Ghana" } },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+233572954845",
          contactType: "customer support",
          areaServed: "GH",
          availableLanguage: ["English"],
        },
        sameAs: SOCIALS,
      },
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        name: "Tangerine",
        alternateName: ["Tangerine Shopper", "tangerineshopper.com"],
        url: `${SITE}/`,
        inLanguage: "en-GH",
        publisher: { "@id": `${SITE}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${SITE}/products/?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "MobileApplication",
        name: "Tangerine: Market to Doorstep",
        operatingSystem: "iOS, Android",
        applicationCategory: "ShoppingApplication",
        offers: { "@type": "Offer", price: "0", priceCurrency: "GHS" },
        installUrl: [APP_STORE_URL, PLAY_URL],
        publisher: { "@id": `${SITE}/#organization` },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQ.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
    body: `<section class="container section"><h1 class="display">The market, at your door</h1>
<p class="lead">Shop real stalls at Madina Market, Accra Mall and local shops from your phone. No queues, no traffic. We shop and deliver.</p>
<p><a class="btn btn-primary" href="${links.products}">Browse products</a> <a class="btn btn-outline" href="${links.shops}">Browse shops</a> <a class="btn btn-outline" href="${links.markets}">Markets &amp; malls</a> <a class="btn btn-outline" href="${links.vendors}">Become a vendor</a> <a class="btn btn-outline" href="${links.download}">Download the app</a></p></section>
<section class="container section"><h2 class="h2">Markets &amp; malls</h2>${storeList(cat.markets, links.market, (m) => `${m.type} · ${cat.shopsIn(m.id).length} shops`)}</section>
<section class="container section"><h2 class="h2">Popular right now</h2>${productList(cat, popular)}</section>
<section class="container section"><h2 class="h2">Shop by category</h2><ul>${cat.categories.map((c) => `<li><a href="${links.category(c.slug)}">${esc(c.name)}</a> (${c.count})</li>`).join("")}</ul></section>
<section class="container section"><h2 class="h2">Shops on Tangerine</h2>${storeList(cat.shops, links.shop, (s) => s.category)}</section>
<section class="container section"><h2 class="h2">Your questions, answered</h2>${FAQ.map(([q, a]) => `<h3 class="h3">${esc(q)}</h3><p class="muted">${esc(a)}</p>`).join("")}</section>`,
  });

  // ----- Lists -----
  pages.push({
    path: links.products,
    title: "Shop groceries & more online in Accra | Tangerine",
    description:
      "Browse groceries, fresh food, drinks, household and personal care products from shops in Accra's markets and malls. Delivered by Tangerine.",
    priority: "0.9",
    changefreq: "daily",
    jsonLd: [breadcrumbLd([{ name: "Home", path: "/" }, { name: "Products", path: links.products }])],
    body: `<section class="container browse"><h1 class="h1">Shop all products</h1>
<p class="muted">${cat.products.length} items from ${cat.shops.length} shops</p>
<ul>${cat.categories.map((c) => `<li><a href="${links.category(c.slug)}">${esc(c.name)}</a></li>`).join("")}</ul>
${productList(cat, cat.products.slice(0, 60))}</section>`,
  });

  pages.push({
    path: links.shops,
    title: "Shops in Accra's markets & malls | Tangerine",
    description:
      "Grocers, mini marts, pharmacies, butchers, fashion and electronics shops in Madina Market, Accra Mall and more. Shop online and get delivery with Tangerine.",
    priority: "0.9",
    changefreq: "daily",
    jsonLd: [breadcrumbLd([{ name: "Home", path: "/" }, { name: "Shops", path: links.shops }])],
    body: `<section class="container browse"><h1 class="h1">Shops on Tangerine</h1>
${storeList(cat.shops, links.shop, (s) => [s.category, cat.marketById.get(s.marketId)?.name].filter(Boolean).join(" · "))}</section>`,
  });

  pages.push({
    path: links.markets,
    title: "Markets & malls in Accra: shop online | Tangerine",
    description:
      "Shop Madina Market, Night Market, Accra Mall and Achimota Mall online. Every shop inside, delivered to your door in Accra by Tangerine.",
    priority: "0.9",
    changefreq: "weekly",
    jsonLd: [breadcrumbLd([{ name: "Home", path: "/" }, { name: "Markets & malls", path: links.markets }])],
    body: `<section class="container browse"><h1 class="h1">Markets &amp; malls</h1>
${storeList(cat.markets, links.market, (m) => `${m.type} · ${cat.shopsIn(m.id).length} shops`)}</section>`,
  });

  pages.push({
    path: links.vendors,
    title: "Sell on Tangerine: become a vendor in Accra | Tangerine",
    description:
      "Own a shop, stall or mini mart in Accra? Sell on Tangerine. Get your own shop page, reach customers across Accra and let us handle delivery. Sign up free in the app.",
    priority: "0.8",
    changefreq: "monthly",
    jsonLd: [breadcrumbLd([{ name: "Home", path: "/" }, { name: "Become a vendor", path: links.vendors }])],
    body: `<section class="container section"><h1 class="display">Your stall, open to all of Accra</h1>
<p class="lead">Sell your products on Tangerine. Customers order from their phones, and we collect from you and deliver to their door.</p>
<h2 class="h2">Set up in a few minutes</h2><ol>
<li>Download the Tangerine app. Free on iPhone and Android.</li>
<li>Go to Account → Become a vendor. Tell us about your store, where it is, and how to reach you.</li>
<li>We verify your shop.</li>
<li>Add your products and start selling.</li></ol>
<p><a href="${APP_STORE_URL}">Download on the App Store</a> · <a href="${PLAY_URL}">Get it on Google Play</a></p></section>`,
  });

  pages.push({
    path: links.download,
    title: "Download the Tangerine app for iPhone & Android",
    description:
      "Get the Tangerine app: shop markets, malls and local shops in Accra and get it delivered to your door. Free on the App Store and Google Play.",
    priority: "0.8",
    changefreq: "monthly",
    // Phones go to their store at once, before the app's JS loads.
    head: `<script>(function(){var u=navigator.userAgent||"";if(/android/i.test(u))location.replace(${JSON.stringify(PLAY_URL)});else if(/iPad|iPhone|iPod/.test(u))location.replace(${JSON.stringify(APP_STORE_URL)});})();</script>`,
    body: `<section class="container section"><h1 class="display">Get the Tangerine app</h1>
<p class="lead">Markets, malls and local shops in Accra, delivered to your door. Free on iPhone and Android.</p>
<p><a class="btn btn-dark" href="${APP_STORE_URL}">Download on the App Store</a> <a class="btn btn-dark" href="${PLAY_URL}">Get it on Google Play</a></p></section>`,
  });

  pages.push({
    path: "/cart/",
    title: "Your cart | Tangerine",
    description: "Your Tangerine cart. Send it to the Tangerine app to check out and get it delivered.",
    noindex: true,
    body: `<section class="container section"><h1 class="h1">Your cart</h1></section>`,
  });

  // ----- Markets -----
  for (const m of cat.markets) {
    const shops = cat.shopsIn(m.id);
    pages.push({
      path: links.market(m.id),
      title: `${m.name}: shop online with delivery in Accra | Tangerine`,
      description: `Shop ${shops.length} shops in ${m.name} online. ${
        m.isMall ? "Delivered as soon as your order is ready" : `Delivered on ${daysList(m.deliveryDays)}`
      }, straight to your door with Tangerine.`,
      image: m.bannerUrl,
      priority: "0.8",
      changefreq: "weekly",
      jsonLd: [
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Markets & malls", path: links.markets },
          { name: m.name, path: links.market(m.id) },
        ]),
        {
          "@context": "https://schema.org",
          "@type": m.isMall ? "ShoppingCenter" : "Place",
          name: m.name,
          url: SITE + links.market(m.id),
          image: m.bannerUrl || undefined,
          address: m.address || undefined,
          aggregateRating:
            m.rating && m.ratingCount
              ? { "@type": "AggregateRating", ratingValue: m.rating, ratingCount: m.ratingCount }
              : undefined,
        },
      ],
      body: `<section class="container browse"><h1 class="h1">${esc(m.name)}</h1>
<p class="muted">${m.isMall ? "Mall" : "Market"} · ${shops.length} shops${m.address ? ` · ${esc(m.address)}` : ""}</p>
<p>${
        m.isMall
          ? "Each shop delivers as soon as your order is ready, together or on its own."
          : `Shops in ${esc(m.name)} deliver together on ${daysList(m.deliveryDays)}.`
      }</p>
<h2 class="h2">Shops in ${esc(m.name)}</h2>${storeList(shops, links.shop, (s) => s.category)}</section>`,
    });
  }

  // ----- Shops -----
  for (const s of cat.shops) {
    const market = s.marketId ? cat.marketById.get(s.marketId) : null;
    const products = cat.productsOf(s.id);
    const groups = new Map();
    for (const p of products) {
      if (!groups.has(p.category)) groups.set(p.category, []);
      groups.get(p.category).push(p);
    }
    pages.push({
      path: links.shop(s.id),
      title: `${s.name}${market ? `, ${market.name}` : ""} | Shop online | Tangerine`,
      description: `Shop ${s.name}${s.category ? ` (${s.category.toLowerCase()})` : ""}${
        market ? ` in ${market.name}` : ""
      } online. ${products.length} products with delivery across Accra by Tangerine.`,
      image: s.bannerUrl || s.logoUrl,
      priority: "0.7",
      changefreq: "daily",
      jsonLd: [
        breadcrumbLd([
          { name: "Home", path: "/" },
          market ? { name: market.name, path: links.market(market.id) } : { name: "Shops", path: links.shops },
          { name: s.name, path: links.shop(s.id) },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "Store",
          name: s.name,
          url: SITE + links.shop(s.id),
          image: s.bannerUrl || s.logoUrl || undefined,
          description: s.about || undefined,
          address: s.address || (market ? `${market.name}, Accra, Ghana` : "Accra, Ghana"),
          containedInPlace: market ? { "@type": "Place", name: market.name, url: SITE + links.market(market.id) } : undefined,
          aggregateRating:
            s.rating && s.ratingCount
              ? { "@type": "AggregateRating", ratingValue: s.rating, ratingCount: s.ratingCount }
              : undefined,
        },
      ],
      body: `<section class="container browse"><h1 class="h1">${esc(s.name)}</h1>
<p class="muted">${[s.category, market?.name].filter(Boolean).map(esc).join(" · ")}</p>
${s.about ? `<p>${esc(s.about)}</p>` : ""}
${[...groups.entries()].map(([c, items]) => `<h2 class="h2">${esc(c)}</h2>${productList(cat, items)}`).join("")}</section>`,
    });
  }

  // ----- Categories -----
  for (const c of cat.categories) {
    const items = cat.products.filter((p) => p.slug === c.slug);
    pages.push({
      path: links.category(c.slug),
      title: `${c.name} | Buy online in Accra | Tangerine`,
      description: `Shop ${c.name.toLowerCase()} from markets, malls and local shops in Accra. Compare prices and get it delivered to your door with Tangerine.`,
      image: c.imageUrl,
      priority: "0.7",
      changefreq: "daily",
      jsonLd: [
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Products", path: links.products },
          { name: c.name, path: links.category(c.slug) },
        ]),
      ],
      body: `<section class="container browse"><h1 class="h1">${esc(c.name)}</h1>
<p class="muted">${items.length} items</p>${productList(cat, items)}</section>`,
    });
  }

  // ----- Products -----
  for (const p of cat.products) {
    const shop = cat.shopById.get(p.shopId);
    const market = shop?.marketId ? cat.marketById.get(shop.marketId) : null;
    const w = weightLabel(p.weight);
    const path = links.product(p.shopId, p.id);
    pages.push({
      path,
      title: `${p.name}${w ? ` (${w})` : ""}: ${money(p.price)} at ${shop.name} | Tangerine`,
      description: `Buy ${p.name}${w ? ` ${w}` : ""} for ${money(p.price)} from ${shop.name}${
        market ? ` in ${market.name}` : ""
      }. ${p.description ? p.description.slice(0, 90) + ". " : ""}Delivered in Accra by Tangerine.`,
      image: p.imageUrl,
      priority: "0.6",
      changefreq: "weekly",
      jsonLd: [
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: p.category, path: links.category(p.slug) },
          { name: p.name, path },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          image: p.imageUrl ? [p.imageUrl] : undefined,
          description: p.description || `${p.name} from ${shop.name}`,
          category: p.category,
          offers: {
            "@type": "Offer",
            url: SITE + path,
            priceCurrency: "GHS",
            price: p.price.toFixed(2),
            availability: p.isOutOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            seller: { "@type": "Organization", name: shop.name },
          },
        },
      ],
      body: `<section class="container browse"><p><a href="${links.category(p.slug)}">${esc(p.category)}</a></p>
${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.name)}" width="400" height="400" style="width:min(400px,100%);height:auto;object-fit:contain">` : ""}
<h1 class="h1">${esc(p.name)}</h1>
${w ? `<p class="muted">${esc(w)}</p>` : ""}
<p class="h2">${money(p.price)}</p>
${p.description ? `<p>${esc(p.description)}</p>` : ""}
<p>Sold by <a href="${links.shop(shop.id)}">${esc(shop.name)}</a>${market ? ` in <a href="${links.market(market.id)}">${esc(market.name)}</a>` : ""}.</p>
<p>${p.isOutOfStock ? "Out of stock." : "In stock."} Checkout happens in the Tangerine app.</p></section>`,
    });
  }

  return pages;
}

// ---------- HTML ----------

// Markers in public/index.html (elements, because the build strips comments).
const SEO_BLOCK = /<meta name="?seo-start"?[^>]*>[\s\S]*?<meta name="?seo-end"?[^>]*>/;
const ROOT_BLOCK = /<div id="?root"?>[\s\S]*?<\/div><template id="?root-end"?><\/template>/;

function render(template, page, cat) {
  const url = SITE + page.path;
  const image = page.image || OG_IMAGE;
  const robots = page.noindex ? "noindex, follow" : "index, follow, max-image-preview:large";
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    `<meta name="robots" content="${robots}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${page.path.startsWith("/products/") && page.path.split("/").length > 4 ? "product" : "website"}">`,
    `<meta property="og:site_name" content="Tangerine">`,
    `<meta property="og:locale" content="en_GH">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${esc(page.title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(page.title)}">`,
    `<meta name="twitter:description" content="${esc(page.description)}">`,
    `<meta name="twitter:image" content="${esc(image)}">`,
    ...(page.jsonLd || []).map(ldScript),
    page.head || "",
  ].join("\n");

  let html = template.replace(SEO_BLOCK, () => head);
  html = html.replace(
    ROOT_BLOCK,
    () => `<div id="root">${nav()}<main id="main">${page.body}</main>${footer(cat)}</div>`
  );
  return html;
}

async function writePage(path, html) {
  const file = join(BUILD, path, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

// ---------- main ----------

const template = await readFile(join(BUILD, "index.html"), "utf8");
if (!SEO_BLOCK.test(template) || !ROOT_BLOCK.test(template)) {
  throw new Error("build/index.html is missing the seo-start/seo-end or root-end markers");
}

let raw;
try {
  raw = await fetchCatalog();
} catch (e) {
  // Don't ship a site with no catalogue: fail the build so the last good
  // deploy stays live.
  console.error("Could not fetch the catalogue:", e.message);
  process.exit(1);
}

await writeFile(join(BUILD, "catalog.json"), JSON.stringify(raw));

// Index it the same way the browser does (src/lib/catalog.js).
const shopById = new Map(raw.shops.map((s) => [s.id, s]));
const marketById = new Map(raw.markets.map((m) => [m.id, m]));
const byShop = new Map();
const catMap = new Map();
for (const p of raw.products) {
  p.slug = slugify(p.category);
  if (!byShop.has(p.shopId)) byShop.set(p.shopId, []);
  byShop.get(p.shopId).push(p);
  const c = catMap.get(p.slug) || { slug: p.slug, name: p.category, count: 0, imageUrl: null };
  c.count += 1;
  if (!c.imageUrl && p.imageUrl && !p.isOutOfStock) c.imageUrl = p.imageUrl;
  catMap.set(p.slug, c);
}
const cat = {
  ...raw,
  shopById,
  marketById,
  productsOf: (id) => byShop.get(id) || [],
  shopsIn: (id) => raw.shops.filter((s) => s.marketId === id),
  categories: [...catMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
};

const pages = buildPages(cat);
for (const page of pages) {
  const html = render(template, page, cat);
  if (page.path === "/") await writeFile(join(BUILD, "index.html"), html);
  else await writePage(page.path, html);
}

// 404.html is a copy of the app shell (no page content, noindex), so
// unknown URLs and share links still load the app.
const shell = render(
  template,
  { path: "/404", title: "Tangerine", description: HOME_DESCRIPTION, noindex: true, body: "" },
  cat
).replace(/<link rel="canonical"[^>]*>\n?/, "");
await writeFile(join(BUILD, "404.html"), shell);

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((p) => !p.noindex)
  .map(
    (p) =>
      `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod><changefreq>${p.changefreq || "weekly"}</changefreq><priority>${p.priority || "0.5"}</priority></url>`
  )
  .join("\n")}
</urlset>
`;
await writeFile(join(BUILD, "sitemap.xml"), sitemap);

await writeFile(
  join(BUILD, "robots.txt"),
  `User-agent: *
Allow: /
Disallow: /cart/
Disallow: /share/

Sitemap: ${SITE}/sitemap.xml
`
);

console.log(
  `Pre-rendered ${pages.length} pages (${raw.markets.length} markets, ${raw.shops.length} shops, ${raw.products.length} products, ${cat.categories.length} categories)`
);
