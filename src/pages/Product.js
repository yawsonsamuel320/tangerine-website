import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Breadcrumbs, LoadError, Loader } from "../components/Bits";
import { Photo, ProductCard } from "../components/Cards";
import { CheckIcon, MinusIcon, PhoneIcon, PlusIcon, StoreIcon, TruckIcon } from "../components/Icons";
import { useCatalog } from "../lib/catalog";
import { useCart } from "../lib/cart";
import { SITE_URL, initials, links, money, weightLabel } from "../lib/format";
import { useSeo } from "../lib/seo";
import NotFound from "./NotFound";
import "./Product.css";

export default function Product() {
  const { shopId, id } = useParams();
  const { catalog, error, retry } = useCatalog();
  const { add, qtyOf } = useCart();
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState(null);
  const [added, setAdded] = useState(false);

  const product = catalog?.product(shopId, id);
  const shop = product ? catalog.shop(product.shopId) : null;
  const market = shop?.marketId ? catalog.market(shop.marketId) : null;
  const w = product ? weightLabel(product.weight) : "";

  useSeo({
    title: product
      ? `${product.name}${w ? ` (${w})` : ""}: ${money(product.price)} at ${shop.name} | Tangerine`
      : catalog
        ? "Product not found | Tangerine"
        : "Tangerine",
    description: product
      ? `Buy ${product.name}${w ? ` ${w}` : ""} for ${money(product.price)} from ${shop.name}${
          market ? ` in ${market.name}` : ""
        }. ${product.description ? product.description.slice(0, 90) + ". " : ""}Delivered in Accra by Tangerine.`
      : undefined,
    path: links.product(shopId, id),
    image: product?.imageUrl,
    noindex: catalog && !product,
    jsonLd: product
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          image: product.imageUrl ? [product.imageUrl] : undefined,
          description: product.description || `${product.name} from ${shop.name}`,
          category: product.category,
          offers: {
            "@type": "Offer",
            url: `${SITE_URL}${links.product(shopId, id)}`,
            priceCurrency: "GHS",
            price: product.price.toFixed(2),
            availability: product.isOutOfStock
              ? "https://schema.org/OutOfStock"
              : "https://schema.org/InStock",
            seller: { "@type": "Organization", name: shop.name },
          },
        }
      : null,
  });

  if (error && !catalog) return <div className="container"><LoadError onRetry={retry} /></div>;
  if (!catalog) return <Loader full title="Loading product…" />;
  if (!product) return <NotFound what="product" />;

  const needsVariant = product.variants.length > 0;
  const inCart = qtyOf(product.id);
  const more = catalog
    .productsOf(shop.id)
    .filter((p) => p.id !== product.id && !p.isOutOfStock)
    .sort((a, b) => (b.category === product.category) - (a.category === product.category))
    .slice(0, 8);

  const onAdd = () => {
    add(product, shop, qty, variant);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: product.category, to: links.category(product.slug) },
          { label: product.name },
        ]}
      />

      <div className="pdp">
        <div className="pdp-media">
          <Photo
            src={product.imageUrl}
            alt={product.name}
            eager
            fallback={<span className="photo-initials photo-initials-lg">{initials(product.name)}</span>}
          />
        </div>

        <div className="pdp-info">
          <Link to={links.shop(shop.id)} className="pdp-shop">
            <StoreIcon size={18} /> {shop.name}
            {market && <span className="muted"> · {market.name}</span>}
          </Link>
          <h1 className="h1">{product.name}</h1>
          {w && <p className="muted">{w}</p>}

          <div className="pdp-price">
            <span className="pdp-price-now">{money(product.price)}</span>
            {product.typicalPrice && (
              <>
                <s className="muted">{money(product.typicalPrice)}</s>
                <span className="badge badge-orange">
                  Save {money(product.typicalPrice - product.price)}
                </span>
              </>
            )}
          </div>

          {product.description && <p className="pdp-desc">{product.description}</p>}

          {needsVariant && (
            <fieldset className="pdp-variants">
              <legend className="small"><strong>Choose an option</strong></legend>
              <div className="pdp-variant-row">
                {product.variants.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`chip${variant === v ? " is-active" : ""}`}
                    aria-pressed={variant === v}
                    onClick={() => setVariant(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {product.isOutOfStock ? (
            <div className="pdp-buy">
              <button className="btn btn-dark btn-lg btn-block" disabled>
                Out of stock
              </button>
            </div>
          ) : (
            <div className="pdp-buy">
              <div className="stepper" aria-label="Quantity">
                <button
                  className="icon-btn"
                  aria-label="One fewer"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                >
                  <MinusIcon size={14} />
                </button>
                <span aria-live="polite">{qty}</span>
                <button
                  className="icon-btn"
                  aria-label="One more"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                >
                  <PlusIcon size={14} />
                </button>
              </div>
              <button
                className="btn btn-primary btn-lg pdp-add"
                onClick={onAdd}
                disabled={needsVariant && !variant}
              >
                {added ? (
                  <>
                    <CheckIcon /> Added
                  </>
                ) : needsVariant && !variant ? (
                  "Choose an option"
                ) : (
                  `Add to cart · ${money(product.price * qty)}`
                )}
              </button>
            </div>
          )}
          {inCart > 0 && (
            <p className="small">
              {inCart} in your cart · <Link to={links.cart} className="link">View cart</Link>
            </p>
          )}

          <ul className="pdp-notes">
            <li>
              <TruckIcon />
              <span>
                {market && !market.isMall
                  ? `Comes with your ${market.name} order on its next market day.`
                  : "Delivered across Accra as soon as it's ready."}
              </span>
            </li>
            <li>
              <PhoneIcon />
              <span>
                Checkout happens in the Tangerine app. Your cart goes with you, and prices are
                confirmed at checkout.
              </span>
            </li>
          </ul>
        </div>
      </div>

      {more.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2 className="h2">More from {shop.name}</h2>
            <Link to={links.shop(shop.id)} className="see-all link">Visit shop</Link>
          </div>
          <div className="grid">
            {more.map((p) => (
              <ProductCard key={p.id} product={p} shop={shop} showShop={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
