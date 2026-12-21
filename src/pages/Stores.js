import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Breadcrumbs, EmptyState, LoadError, Loader } from "../components/Bits";
import { Photo, ProductCard, Rating, SkeletonGrid, StoreCard } from "../components/Cards";
import { ClockIcon, LinkIcon, PinIcon, TruckIcon } from "../components/Icons";
import { DAY_NAMES, formatTime, isOpenNow, useCatalog } from "../lib/catalog";
import { SITE_URL, initials, isMobile, links } from "../lib/format";
import { useSeo } from "../lib/seo";
import NotFound from "./NotFound";
import "./Browse.css";

const daysList = (days) => {
  const names = days.map((d) => DAY_NAMES[d - 1]);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
};

// ====================== Lists ======================

export function ShopsPage() {
  const { catalog, error, retry } = useCatalog();
  const [cat, setCat] = useState("");

  useSeo({
    title: "Shops in Accra's markets & malls | Tangerine",
    description:
      "Grocers, mini marts, pharmacies, butchers, fashion and electronics shops in Madina Market, Accra Mall and more. Shop online and get delivery with Tangerine.",
    path: links.shops,
  });

  const cats = useMemo(
    () => (catalog ? [...new Set(catalog.shops.map((s) => s.category).filter(Boolean))].sort() : []),
    [catalog]
  );
  const list = catalog ? catalog.shops.filter((s) => !cat || s.category === cat) : [];

  return (
    <div className="container browse">
      <div className="browse-head">
        <h1 className="h1">Shops on Tangerine</h1>
        <p className="muted">
          Real shops and stalls from Accra's markets and malls. Pick one to see everything it
          sells.
        </p>
      </div>
      {catalog && cats.length > 1 && (
        <div className="browse-bar">
          <div className="scroll-row browse-chips">
            <button className={`chip${!cat ? " is-active" : ""}`} onClick={() => setCat("")}>
              All shops
            </button>
            {cats.map((c) => (
              <button
                key={c}
                className={`chip${cat === c ? " is-active" : ""}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
      {error && !catalog ? (
        <LoadError onRetry={retry} />
      ) : !catalog ? (
        <SkeletonGrid n={8} kind="store" />
      ) : (
        <div className="grid-stores fade-in" key={cat}>
          {list.map((s) => (
            <StoreCard
              key={s.id}
              store={s}
              kind="shop"
              subtitle={[s.category, catalog.market(s.marketId)?.name].filter(Boolean).join(" · ")}
              count={`${catalog.productsOf(s.id).length} products`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MarketsPage() {
  const { catalog, error, retry } = useCatalog();

  useSeo({
    title: "Markets & malls in Accra: shop online | Tangerine",
    description:
      "Shop Madina Market, Night Market, Accra Mall and Achimota Mall online. Every shop inside, delivered to your door in Accra by Tangerine.",
    path: links.markets,
  });

  const malls = catalog ? catalog.markets.filter((m) => m.isMall) : [];
  const markets = catalog ? catalog.markets.filter((m) => !m.isMall) : [];

  const section = (title, sub, items) =>
    items.length > 0 && (
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <div>
            <h2 className="h2">{title}</h2>
            <p className="muted">{sub}</p>
          </div>
        </div>
        <div className="grid-stores">
          {items.map((m) => (
            <StoreCard
              key={m.id}
              store={m}
              kind="market"
              subtitle={m.address || `${catalog.shopsIn(m.id).length} shops`}
              count={m.address ? `${catalog.shopsIn(m.id).length} shops` : null}
            />
          ))}
        </div>
      </section>
    );

  return (
    <div className="container browse">
      <div className="browse-head" style={{ marginBottom: 40 }}>
        <h1 className="h1">Markets &amp; malls</h1>
        <p className="muted">Shop several stalls at once. They all come on one delivery.</p>
      </div>
      {error && !catalog ? (
        <LoadError onRetry={retry} />
      ) : !catalog ? (
        <SkeletonGrid n={4} kind="store" />
      ) : (
        <div className="fade-in">
          {section("Markets", "Delivered together on market days.", markets)}
          {section("Malls", "Delivered as soon as your order is ready.", malls)}
        </div>
      )}
    </div>
  );
}

// ====================== Detail ======================

function StoreHeader({ store, crumbs, children }) {
  return (
    <div className="store-hero">
      <Breadcrumbs items={crumbs} />
      <div className="store-banner">
        <Photo
          src={store.bannerUrl}
          alt={`${store.name}`}
          eager
          fallback={<span className="photo-initials photo-initials-lg">{initials(store.name)}</span>}
        />
      </div>
      <div className="store-id">
        <div className="store-logo">
          <Photo
            src={store.logoUrl}
            alt=""
            fallback={<span className="photo-initials">{initials(store.name)}</span>}
          />
        </div>
      </div>
      <div className="store-title" style={{ marginTop: 16 }}>
        <h1 className="h1">{store.name}</h1>
        <div className="store-meta">{children}</div>
      </div>
    </div>
  );
}

function ShareStore({ kind, id, name }) {
  const [copied, setCopied] = useState(false);
  const url = `${SITE_URL}/share/${kind}/${id}`;
  const share = async () => {
    if (navigator.share && isMobile()) {
      try {
        await navigator.share({ title: name, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  };
  return (
    <button className="btn btn-outline btn-block" onClick={share}>
      <LinkIcon /> {copied ? "Link copied" : `Share this ${kind}`}
    </button>
  );
}

export function ShopPage() {
  const { id } = useParams();
  const { catalog, error, retry } = useCatalog();
  const shop = catalog?.shop(id);
  const market = shop?.marketId ? catalog.market(shop.marketId) : null;
  const products = useMemo(() => (shop ? catalog.productsOf(shop.id) : []), [catalog, shop]);

  const groups = useMemo(() => {
    const m = new Map();
    for (const p of products) {
      if (!m.has(p.category)) m.set(p.category, []);
      m.get(p.category).push(p);
    }
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [products]);

  useSeo({
    title: shop
      ? `${shop.name}${market ? `, ${market.name}` : ""} | Shop online | Tangerine`
      : catalog
        ? "Shop not found | Tangerine"
        : "Tangerine",
    description: shop
      ? `Shop ${shop.name}${shop.category ? ` (${shop.category.toLowerCase()})` : ""}${
          market ? ` in ${market.name}` : ""
        } online. ${products.length} products with delivery across Accra by Tangerine.`
      : undefined,
    path: links.shop(id),
    image: shop?.bannerUrl || shop?.logoUrl,
    noindex: catalog && !shop,
  });

  if (error && !catalog) return <div className="container"><LoadError onRetry={retry} /></div>;
  if (!catalog) return <Loader full title="Opening shop…" />;
  if (!shop) return <NotFound what="shop" />;

  const open = isOpenNow(shop);
  const today = (new Date().getDay() + 6) % 7;
  const slug = (s) => `cat-${s.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;

  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <StoreHeader
        store={shop}
        crumbs={[
          { label: "Home", to: "/" },
          market ? { label: market.name, to: links.market(market.id) } : { label: "Shops", to: links.shops },
          { label: shop.name },
        ]}
      >
        {shop.category && <span>{shop.category}</span>}
        <Rating rating={shop.rating} count={shop.ratingCount} />
        {market && (
          <Link to={links.market(market.id)}>
            <PinIcon size={16} /> {market.name}
          </Link>
        )}
        <span>
          <span className={open ? "dot-open" : "dot-closed"} /> {open ? "Open now" : "Closed now"}
        </span>
      </StoreHeader>

      <div className="store-layout">
        <div>
          {groups.length > 1 && (
            <div className="store-tabs">
              <div className="scroll-row">
                {groups.map(([c, items]) => (
                  <a key={c} href={`#${slug(c)}`} className="chip">
                    {c} <span className="muted">{items.length}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
          <div style={{ paddingTop: 24 }}>
            {products.length === 0 ? (
              <EmptyState title="No products listed yet">
                This shop is still adding its products. Check back soon.
              </EmptyState>
            ) : (
              groups.map(([c, items]) => (
                <section key={c} id={slug(c)} className="cat-section">
                  <h2 className="h2">{c}</h2>
                  <div className="grid">
                    {items.map((p) => (
                      <ProductCard key={p.id} product={p} shop={shop} showShop={false} />
                    ))}
                  </div>
                </section>
              ))
            )}
          </div>
        </div>

        <aside className="store-aside">
          {shop.about && (
            <div className="panel">
              <h2>About</h2>
              <p className="muted small">{shop.about}</p>
            </div>
          )}
          <div className="panel">
            <h2>Delivery</h2>
            <p className="small muted" style={{ display: "flex", gap: 10 }}>
              <TruckIcon />
              <span>
                {market && !market.isMall
                  ? `Delivered with ${market.name} orders on ${daysList(market.deliveryDays)}.`
                  : `Ready in about ${shop.prepTimeMins} min, then delivered straight to you.`}
              </span>
            </p>
            {shop.address && (
              <p className="small muted" style={{ display: "flex", gap: 10, marginTop: 10 }}>
                <PinIcon />
                <span>{shop.address}</span>
              </p>
            )}
          </div>
          {shop.hours.length > 0 && (
            <div className="panel">
              <h2 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <ClockIcon /> Opening hours
              </h2>
              <table className="hours">
                <tbody>
                  {DAY_NAMES.map((d, i) => {
                    const h = shop.hours.find((x) => x.day === d.toLowerCase());
                    return (
                      <tr key={d} className={i === today ? "is-today" : ""}>
                        <td>{d}</td>
                        <td>
                          {h && h.isOpen ? `${formatTime(h.open)} – ${formatTime(h.close)}` : "Closed"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <ShareStore kind="shop" id={shop.id} name={shop.name} />
        </aside>
      </div>
    </div>
  );
}

export function MarketPage() {
  const { id } = useParams();
  const { catalog, error, retry } = useCatalog();
  const market = catalog?.market(id);
  const shops = market ? catalog.shopsIn(market.id) : [];
  const productCount = shops.reduce((n, s) => n + catalog.productsOf(s.id).length, 0);
  const popular = market
    ? shops
        .flatMap((s) => catalog.productsOf(s.id))
        .filter((p) => !p.isOutOfStock && p.imageUrl)
        .sort((a, b) => b.isPopular - a.isPopular)
        .slice(0, 10)
    : [];

  useSeo({
    title: market
      ? `${market.name}: shop online with delivery in Accra | Tangerine`
      : catalog
        ? "Market not found | Tangerine"
        : "Tangerine",
    description: market
      ? `Shop ${shops.length} shops in ${market.name} online. ${
          market.isMall
            ? "Delivered as soon as your order is ready"
            : `Delivered on ${daysList(market.deliveryDays)}`
        }, straight to your door with Tangerine.`
      : undefined,
    path: links.market(id),
    image: market?.bannerUrl,
    noindex: catalog && !market,
  });

  if (error && !catalog) return <div className="container"><LoadError onRetry={retry} /></div>;
  if (!catalog) return <Loader full title="Opening market…" />;
  if (!market) return <NotFound what="market" />;

  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <StoreHeader
        store={market}
        crumbs={[
          { label: "Home", to: "/" },
          { label: "Markets & malls", to: links.markets },
          { label: market.name },
        ]}
      >
        <span>{market.isMall ? "Mall" : "Market"}</span>
        <Rating rating={market.rating} count={market.ratingCount} />
        <span>{shops.length} shops · {productCount} products</span>
        {market.address && (
          <span>
            <PinIcon size={16} /> {market.address}
          </span>
        )}
      </StoreHeader>

      <div className="store-layout">
        <div>
          <section className="section" style={{ paddingTop: 0 }}>
            <h2 className="h2" style={{ marginBottom: 20 }}>Shops in {market.name}</h2>
            {shops.length ? (
              <div className="grid-stores">
                {shops.map((s) => (
                  <StoreCard
                    key={s.id}
                    store={s}
                    kind="shop"
                    subtitle={s.category}
                    count={`${catalog.productsOf(s.id).length} products`}
                  />
                ))}
              </div>
            ) : (
              <EmptyState title="Shops coming soon">
                We're bringing {market.name}'s shops onto Tangerine.
              </EmptyState>
            )}
          </section>
          {popular.length > 0 && (
            <section className="section">
              <h2 className="h2" style={{ marginBottom: 20 }}>Popular in {market.name}</h2>
              <div className="grid">
                {popular.map((p) => (
                  <ProductCard key={p.id} product={p} shop={catalog.shop(p.shopId)} />
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className="store-aside">
          <div className="panel">
            <h2>How delivery works</h2>
            <p className="small muted" style={{ display: "flex", gap: 10 }}>
              <TruckIcon />
              <span>
                {market.isMall
                  ? "Each shop delivers as soon as your order is ready, together or on its own."
                  : `Shops in ${market.name} deliver together on ${daysList(
                      market.deliveryDays
                    )}. Order before ${formatTime(`${market.cutoffHour}:00`)} to make that day's delivery.`}
              </span>
            </p>
          </div>
          <ShareStore kind="market" id={market.id} name={market.name} />
        </aside>
      </div>
    </div>
  );
}
