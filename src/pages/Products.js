import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Breadcrumbs, EmptyState, LoadError } from "../components/Bits";
import { ProductCard, SkeletonGrid } from "../components/Cards";
import { SearchIcon } from "../components/Icons";
import { searchProducts, useCatalog } from "../lib/catalog";
import { links } from "../lib/format";
import { useSeo } from "../lib/seo";
import NotFound from "./NotFound";
import "./Browse.css";

const PAGE = 40;

const SORTS = {
  relevance: { label: "Recommended", fn: null },
  "price-asc": { label: "Price: low to high", fn: (a, b) => a.price - b.price },
  "price-desc": { label: "Price: high to low", fn: (a, b) => b.price - a.price },
  name: { label: "Name: A to Z", fn: (a, b) => a.name.localeCompare(b.name) },
};

export default function Products() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") || "").trim();
  const sort = SORTS[params.get("sort")] ? params.get("sort") : "relevance";
  const { catalog, error, retry } = useCatalog();
  const [shown, setShown] = useState(PAGE);

  const category = catalog && slug ? catalog.category(slug) : null;

  const results = useMemo(() => {
    if (!catalog) return [];
    let list = q ? searchProducts(catalog, q) : catalog.products;
    if (slug) list = list.filter((p) => p.slug === slug);
    if (!q && !slug) {
      // Recommended: popular first, in-stock before out of stock
      list = [...list].sort(
        (a, b) =>
          a.isOutOfStock - b.isOutOfStock ||
          b.isPopular - a.isPopular ||
          !!b.imageUrl - !!a.imageUrl
      );
    } else {
      list = [...list].sort((a, b) => a.isOutOfStock - b.isOutOfStock);
    }
    const fn = SORTS[sort].fn;
    return fn ? [...list].sort(fn) : list;
  }, [catalog, q, slug, sort]);

  const name = category?.name;
  const title = q
    ? `"${q}" on Tangerine | Search products in Accra`
    : name
      ? `${name} | Buy online in Accra | Tangerine`
      : "Shop groceries & more online in Accra | Tangerine";
  const description = name
    ? `Shop ${name.toLowerCase()} from markets, malls and local shops in Accra. Compare prices and get it delivered to your door with Tangerine.`
    : "Browse groceries, fresh food, drinks, household and personal care products from shops in Accra's markets and malls. Delivered by Tangerine.";

  useSeo({
    title,
    description,
    path: slug ? links.category(slug) : links.products,
    noindex: !!q,
  });

  if (catalog && slug && !category) return <NotFound />;

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
    setShown(PAGE);
  };

  return (
    <div className="container browse">
      <div className="browse-head">
        {slug && (
          <Breadcrumbs
            items={[
              { label: "Home", to: "/" },
              { label: "Products", to: links.products },
              { label: name || "Category" },
            ]}
          />
        )}
        <h1 className="h1">
          {q ? (
            <>Results for “{q}”</>
          ) : name ? (
            name
          ) : (
            "Shop all products"
          )}
        </h1>
        {catalog && (
          <p className="muted">
            {results.length.toLocaleString()} {results.length === 1 ? "item" : "items"}
            {q && slug ? ` in ${name}` : ""}
            {!q && !slug ? ` from ${catalog.shops.length} shops` : ""}
          </p>
        )}
      </div>

      {catalog && (
        <div className="browse-bar">
          <div className="scroll-row browse-chips">
            <Link
              to={q ? links.search(q) : links.products}
              className={`chip${!slug ? " is-active" : ""}`}
            >
              All
            </Link>
            {catalog.categories.map((c) => (
              <Link
                key={c.slug}
                to={links.category(c.slug) + (q ? `?q=${encodeURIComponent(q)}` : "")}
                className={`chip${slug === c.slug ? " is-active" : ""}`}
              >
                {c.name}
              </Link>
            ))}
          </div>
          <label className="sort">
            <span className="visually-hidden">Sort by</span>
            <select value={sort} onChange={(e) => setParam("sort", e.target.value === "relevance" ? "" : e.target.value)}>
              {Object.entries(SORTS).map(([k, s]) => (
                <option key={k} value={k}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {error && !catalog ? (
        <LoadError onRetry={retry} />
      ) : !catalog ? (
        <SkeletonGrid n={12} />
      ) : results.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={24} />}
          title="No matches yet"
          action={
            <Link to={links.products} className="btn btn-dark" style={{ marginTop: 20 }}>
              Browse everything
            </Link>
          }
        >
          We couldn't find “{q}”{name ? ` in ${name}` : ""}. Try a shorter word, or check the
          spelling.
        </EmptyState>
      ) : (
        <>
          <div className="grid grid-wide fade-in" key={`${q}|${slug}|${sort}`}>
            {results.slice(0, shown).map((p) => (
              <ProductCard key={p.id} product={p} shop={catalog.shop(p.shopId)} />
            ))}
          </div>
          {shown < results.length && (
            <div className="browse-more">
              <p className="small muted">
                Showing {shown} of {results.length}
              </p>
              <button className="btn btn-dark" onClick={() => setShown((n) => n + PAGE)}>
                Show more
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
