import { useState } from "react";
import { Link } from "react-router-dom";
import { isOpenNow } from "../lib/catalog";
import { useCart } from "../lib/cart";
import { initials, links, money, weightLabel } from "../lib/format";
import { CheckIcon, PlusIcon, StarIcon, StoreIcon } from "./Icons";
import "./Cards.css";

/** Image that fades in, with a soft placeholder until it loads or if it fails. */
export function Photo({ src, alt, className = "", fallback, eager = false }) {
  const [state, setState] = useState(src ? "loading" : "error");
  return (
    <div className={`photo ${className} is-${state}`}>
      {src && state !== "error" && (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
        />
      )}
      {state === "error" && <div className="photo-fallback">{fallback}</div>}
    </div>
  );
}

export function Rating({ rating, count }) {
  if (!rating || !count) return null;
  return (
    <span className="rating">
      <StarIcon /> {Number(rating).toFixed(1)}
      <span className="muted"> ({count})</span>
    </span>
  );
}

export function ProductCard({ product, shop, showShop = true }) {
  const { add, qtyOf } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const inCart = qtyOf(product.id);
  const href = links.product(product.shopId, product.id);
  const w = weightLabel(product.weight);
  const needsVariant = product.variants?.length > 0;

  const onAdd = (e) => {
    e.preventDefault();
    add(product, shop, 1, null);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="pcard">
      <Link to={href} className="pcard-link">
        <div className="pcard-media">
          <Photo
            src={product.imageUrl}
            alt={product.name}
            fallback={<span className="photo-initials">{initials(product.name)}</span>}
          />
          {product.isOutOfStock ? (
            <span className="badge pcard-badge">Out of stock</span>
          ) : product.typicalPrice ? (
            <span className="badge pcard-badge">
              Save {money(product.typicalPrice - product.price)}
            </span>
          ) : product.isPopular ? (
            <span className="badge pcard-badge">Popular</span>
          ) : null}
        </div>
        <div className="pcard-body">
          <h3 className="pcard-name">{product.name}</h3>
          {showShop && shop && <p className="pcard-meta">{shop.name}</p>}
          {w && <p className="pcard-meta">{w}</p>}
          <p className="pcard-price">
            <strong>{money(product.price)}</strong>
            {product.typicalPrice && <s className="muted">{money(product.typicalPrice)}</s>}
          </p>
        </div>
      </Link>
      {!product.isOutOfStock &&
        (needsVariant ? (
          <Link to={href} className="pcard-add" aria-label={`Choose options for ${product.name}`}>
            <PlusIcon />
          </Link>
        ) : (
          <button
            className={`pcard-add${justAdded ? " is-added" : ""}`}
            onClick={onAdd}
            aria-label={`Add ${product.name} to cart`}
          >
            {justAdded ? <CheckIcon /> : <PlusIcon />}
            {inCart > 0 && !justAdded && <span className="pcard-qty">{inCart}</span>}
          </button>
        ))}
    </article>
  );
}

export function StoreCard({ store, kind, subtitle, count }) {
  const href = kind === "market" ? links.market(store.id) : links.shop(store.id);
  const closed = kind === "shop" && !isOpenNow(store);
  return (
    <Link to={href} className="scard">
      <div className="scard-media">
        <Photo
          src={store.bannerUrl || store.logoUrl}
          alt={store.name}
          fallback={
            <span className="photo-store">
              <StoreIcon size={28} />
              <span>{store.name}</span>
            </span>
          }
        />
        {kind === "market" && (
          <span className="badge scard-badge">{store.isMall ? "Mall" : "Market"}</span>
        )}
        {closed && <span className="badge scard-badge">Closed now</span>}
        {store.logoUrl && store.bannerUrl && (
          <img className="scard-logo" src={store.logoUrl} alt="" loading="lazy" />
        )}
      </div>
      <div className="scard-body">
        <div className="scard-title-row">
          <h3 className="scard-name">{store.name}</h3>
          <Rating rating={store.rating} count={store.ratingCount} />
        </div>
        {subtitle && <p className="muted">{subtitle}</p>}
        {count != null && <p className="muted">{count}</p>}
      </div>
    </Link>
  );
}

export function CategoryTile({ category }) {
  return (
    <Link to={links.category(category.slug)} className="ctile">
      <Photo
        src={category.imageUrl}
        alt=""
        className="ctile-img"
        fallback={<span className="photo-initials">{initials(category.name)}</span>}
      />
      <span className="ctile-name">{category.name}</span>
    </Link>
  );
}

// ---------- Skeletons ----------

export function ProductSkeleton() {
  return (
    <div className="pcard" aria-hidden="true">
      <div className="skel" style={{ aspectRatio: "1 / 1", borderRadius: "var(--r-card)" }} />
      <div className="pcard-body">
        <div className="skel" style={{ height: 14, width: "85%", marginTop: 4 }} />
        <div className="skel" style={{ height: 12, width: "50%", marginTop: 8 }} />
        <div className="skel" style={{ height: 14, width: "35%", marginTop: 10 }} />
      </div>
    </div>
  );
}

export function StoreSkeleton() {
  return (
    <div className="scard" aria-hidden="true">
      <div className="skel" style={{ aspectRatio: "20 / 19", borderRadius: "var(--r-card)" }} />
      <div className="scard-body">
        <div className="skel" style={{ height: 15, width: "70%", marginTop: 4 }} />
        <div className="skel" style={{ height: 13, width: "45%", marginTop: 8 }} />
      </div>
    </div>
  );
}

export function SkeletonGrid({ n = 8, kind = "product" }) {
  const Item = kind === "store" ? StoreSkeleton : ProductSkeleton;
  return (
    <div className={kind === "store" ? "grid-stores" : "grid"} role="status" aria-label="Loading">
      {Array.from({ length: n }, (_, i) => (
        <Item key={i} />
      ))}
    </div>
  );
}
