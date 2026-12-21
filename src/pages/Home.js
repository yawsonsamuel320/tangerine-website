import { Link } from "react-router-dom";
import { CategoryTile, ProductCard, SkeletonGrid, StoreCard } from "../components/Cards";
import { LoadError, QR, StoreBadges } from "../components/Bits";
import { BagIcon, PhoneIcon, TruckIcon } from "../components/Icons";
import Row from "../components/Row";
import SearchBar from "../components/SearchBar";
import { useCatalog } from "../lib/catalog";
import { SITE_URL, links, money } from "../lib/format";
import { useSeo } from "../lib/seo";
import shopperImg from "../assets/img/shopper-cart.webp";
import riderImg from "../assets/img/delivery-rider.webp";
import appImg from "../assets/img/app-screen.webp";
import "./Home.css";

export const HOME_TITLE = "Tangerine | Groceries & market shopping delivered in Accra, Ghana";
export const HOME_DESCRIPTION =
  "Shop Madina Market, Accra Mall and local shops online with Tangerine. Browse groceries, food, household items and more, then check out in the Tangerine app for doorstep delivery in Accra.";

const POPULAR_SEARCHES = ["Rice", "Tomatoes", "Chicken", "Milo", "Cooking oil", "Eggs"];

const FAQ = [
  {
    q: "What is Tangerine?",
    a: "Tangerine is a market-to-doorstep shopping app in Ghana. You pick items from real shops in markets like Madina Market and malls like Accra Mall, and we buy and deliver them to you.",
  },
  {
    q: "Can I order on the website?",
    a: "You can browse every shop and product and build your cart here. To pay and track your delivery, send the cart to the Tangerine app: on your phone it opens in the app, and on a computer you scan a QR code.",
  },
  {
    q: "Where does Tangerine deliver?",
    a: "Across Accra. Mall shops deliver as soon as your order is ready. Market shops deliver together on the market's delivery days, so one trip brings everything.",
  },
  {
    q: "How do I sell on Tangerine?",
    a: "Download the app and sign up as a vendor from your account page. Once we've verified your shop, you add your products and start getting orders.",
  },
];

export default function Home() {
  const { catalog, error, retry } = useCatalog();

  useSeo({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
  });

  const withImage = (p) => !p.isOutOfStock && p.imageUrl;
  const popular = catalog
    ? [
        ...catalog.products.filter((p) => p.isPopular && withImage(p)),
        ...catalog.products.filter((p) => !p.isPopular && withImage(p)),
      ].slice(0, 12)
    : [];
  const featuredShops = catalog
    ? [...catalog.shops]
        .sort(
          (a, b) =>
            (b.bannerUrl ? 1 : 0) - (a.bannerUrl ? 1 : 0) ||
            catalog.productsOf(b.id).length - catalog.productsOf(a.id).length
        )
        .slice(0, 10)
    : [];
  // A few big categories get their own row, like Airbnb's "Homes in Tema".
  const categoryRows = catalog
    ? catalog.categories
        .map((c) => ({ ...c, items: catalog.products.filter((p) => p.category === c.name && withImage(p)) }))
        .filter((c) => c.items.length >= 6)
        .slice(0, 3)
    : [];
  // Price tags over the hero photo, like the prices on Airbnb's map.
  const pins = popular.slice(0, 3);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy fade-in">
            <h1 className="display">
              The market,
              <br />
              at your door
            </h1>
            <p className="lead">
              Shop real stalls at Madina Market, Accra Mall and local shops from your phone. We
              shop and deliver.
            </p>
            <SearchBar />
            <div className="hero-popular">
              {POPULAR_SEARCHES.map((s) => (
                <Link key={s} to={links.search(s)} className="chip">
                  {s}
                </Link>
              ))}
            </div>
          </div>

          <div className="hero-art">
            <img
              className="hero-art-img"
              src={shopperImg}
              alt="A Tangerine shopper pushing a trolley full of groceries"
              width="900"
              height="900"
              fetchPriority="high"
            />
            <span className="hero-tip" aria-hidden="true">Browse prices near you</span>
            {pins.map((p, i) => (
              <Link
                key={p.id}
                to={links.product(p.shopId, p.id)}
                className={`hero-pin hero-pin-${i + 1} fade-in`}
                title={p.name}
              >
                <img src={p.imageUrl} alt="" loading="lazy" />
                <span className="visually-hidden">{p.name}, </span>
                {money(p.price).replace(/\.00$/, "")}
              </Link>
            ))}
            <span className="hero-pin hero-pin-home" aria-hidden="true">
              <TruckIcon size={22} />
            </span>
          </div>
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      <section className="container home-cats" aria-label="Shop by category">
        <div className="scroll-row">
          {catalog
            ? catalog.categories.slice(0, 16).map((c) => <CategoryTile key={c.slug} category={c} />)
            : Array.from({ length: 10 }, (_, i) => (
                <div key={i} className="ctile" aria-hidden="true">
                  <div className="skel" style={{ width: 72, height: 72, borderRadius: "50%" }} />
                  <div className="skel" style={{ width: 64, height: 10 }} />
                </div>
              ))}
        </div>
      </section>

      {error && !catalog ? (
        <div className="container"><LoadError onRetry={retry} /></div>
      ) : !catalog ? (
        <section className="container row">
          <div className="skel" style={{ width: 240, height: 24, marginBottom: 20 }} />
          <SkeletonGrid n={6} />
        </section>
      ) : (
        <div className="home-rows">
          <Row title="Popular right now" to={links.products}>
            {popular.map((p) => (
              <ProductCard key={p.id} product={p} shop={catalog.shop(p.shopId)} />
            ))}
          </Row>

          <Row title="Markets & malls" to={links.markets} stores>
            {catalog.markets.map((m) => (
              <StoreCard
                key={m.id}
                store={m}
                kind="market"
                subtitle={`${catalog.shopsIn(m.id).length} shops`}
              />
            ))}
          </Row>

          {categoryRows.map((c) => (
            <Row key={c.slug} title={c.name} to={links.category(c.slug)}>
              {c.items.slice(0, 12).map((p) => (
                <ProductCard key={p.id} product={p} shop={catalog.shop(p.shopId)} />
              ))}
            </Row>
          ))}

          <Row title="Shops on Tangerine" to={links.shops} stores>
            {featuredShops.map((s) => (
              <StoreCard
                key={s.id}
                store={s}
                kind="shop"
                subtitle={[s.category, catalog.market(s.marketId)?.name].filter(Boolean).join(" · ")}
              />
            ))}
          </Row>
        </div>
      )}

      {/* ---------- Vendor banner ---------- */}
      <section className="container home-banner">
        <div className="banner narrow">
          <img className="banner-art" src={riderImg} alt="" loading="lazy" width="580" height="872" />
          <div>
            <h2 className="h3">Own a shop or market stall?</h2>
            <p>Sell to customers across Accra. We bring the orders and handle delivery.</p>
          </div>
          <Link to={links.vendors} className="btn btn-dark">
            Become a vendor
          </Link>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="container section-lg">
        <h2 className="display center how-title">Shopping with Tangerine is easy</h2>
        <ol className="features narrow">
          <li>
            <span className="tile-icon"><BagIcon /></span>
            <h3 className="h3">Pick your items</h3>
            <p className="muted">Browse shops in markets and malls, here or in the app, and fill your cart.</p>
          </li>
          <li>
            <span className="tile-icon"><PhoneIcon /></span>
            <h3 className="h3">Check out in the app</h3>
            <p className="muted">
              Send your cart to the app in one tap, or scan a QR code from your computer.
            </p>
          </li>
          <li>
            <span className="tile-icon"><TruckIcon /></span>
            <h3 className="h3">Get it at your door</h3>
            <p className="muted">We shop, pack and deliver. Follow your order in the app until it arrives.</p>
          </li>
        </ol>
        <div className="center-actions">
          <Link to={links.products} className="btn btn-dark btn-xl">
            Start shopping
          </Link>
        </div>
      </section>

      {/* ---------- App ---------- */}
      <section className="container section-lg home-app">
        <h2 className="display center">Everything's faster in the app</h2>
        <p className="lead center home-app-lead">
          Save your address, pay with mobile money, and track every delivery.
        </p>
        <div className="showcase narrow">
          <figure>
            <div className="showcase-card">
              <img src={appImg} alt="The Tangerine app home screen" loading="lazy" width="480" height="876" />
            </div>
            <figcaption>
              <h3 className="h3">Every market in one app</h3>
              <p className="muted">The same shops and prices you see here, in your pocket.</p>
            </figcaption>
          </figure>
          <figure>
            <div className="showcase-card showcase-card-qr">
              <QR value={`${SITE_URL}/download/`} size={168} label="QR code to download the Tangerine app" />
              <StoreBadges />
            </div>
            <figcaption>
              <h3 className="h3">Get it in seconds</h3>
              <p className="muted">Scan with your phone's camera, or download it from your app store.</p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="container section-lg faq">
        <h2 className="display center">Your questions, answered</h2>
        <div className="faq-list">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p className="muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

export { FAQ };
