import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, Loader, QR, StoreBadges } from "../components/Bits";
import { Photo } from "../components/Cards";
import {
  CartIcon,
  CheckIcon,
  LinkIcon,
  MinusIcon,
  PhoneIcon,
  PlusIcon,
  ShieldIcon,
  TrashIcon,
  WhatsAppIcon,
} from "../components/Icons";
import { useCart } from "../lib/cart";
import { PLAY_URL, initials, isAndroid, isIOS, isMobile, links, money, storeUrl } from "../lib/format";
import { createSharedCart, handoffErrorMessage } from "../lib/handoff";
import { useSeo } from "../lib/seo";
import "./Cart.css";

const signature = (items) =>
  items.map((i) => `${i.productId}:${i.variant || ""}:${i.quantity}`).sort().join("|");

export default function Cart() {
  const { items, count, subtotal, setQuantity, clear } = useCart();
  const [handoff, setHandoff] = useState({ status: "idle" });
  const sig = useMemo(() => signature(items), [items]);

  useSeo({
    title: count ? `Your cart (${count}) | Tangerine` : "Your cart | Tangerine",
    description: "Your Tangerine cart. Send it to the Tangerine app to check out and get it delivered.",
    path: links.cart,
    noindex: true,
  });

  // A changed cart needs a new link.
  useEffect(() => {
    setHandoff((h) => (h.sig && h.sig !== sig ? { status: "idle" } : h));
  }, [sig]);

  const groups = useMemo(() => {
    const m = new Map();
    for (const i of items) {
      const k = i.vendorId;
      if (!m.has(k)) m.set(k, { name: i.vendorName || "Shop", vendorId: k, items: [] });
      m.get(k).items.push(i);
    }
    return [...m.values()];
  }, [items]);

  const start = async () => {
    if (handoff.status === "ready" && handoff.sig === sig) return;
    setHandoff({ status: "working" });
    try {
      const link = await createSharedCart(items);
      setHandoff({ status: "ready", sig, ...link });
    } catch (e) {
      setHandoff({ status: "error", message: handoffErrorMessage(e) });
    }
  };

  if (!items.length) {
    return (
      <div className="container">
        <EmptyState
          icon={<CartIcon size={26} />}
          title="Your cart is empty"
          action={
            <Link to={links.products} className="btn btn-primary btn-lg" style={{ marginTop: 24 }}>
              Start shopping
            </Link>
          }
        >
          Browse shops in Accra's markets and malls and add what you need. When you're
          ready, we'll send your cart to the Tangerine app to check out.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <h1 className="h1">Your cart</h1>

      <div className="cart-layout">
        <div>
          {groups.map((g) => (
            <section key={g.vendorId} className="cart-group">
              <h2 className="h3">
                <Link to={links.shop(g.vendorId)}>{g.name}</Link>
              </h2>
              <ul>
                {g.items.map((i) => (
                  <li key={i.productId + (i.variant || "")} className="cart-line">
                    <Link to={links.product(i.vendorId, i.productId)} className="cart-thumb">
                      <Photo
                        src={i.imageUrl}
                        alt={i.name}
                        fallback={<span className="photo-initials">{initials(i.name)}</span>}
                      />
                    </Link>
                    <div className="cart-line-info">
                      <Link to={links.product(i.vendorId, i.productId)} className="cart-line-name">
                        {i.name}
                      </Link>
                      {i.variant && <p className="small muted">{i.variant}</p>}
                      <p className="small muted">{money(i.price)} each</p>
                      <div className="cart-line-actions">
                        <div className="stepper">
                          <button
                            className="icon-btn"
                            aria-label={i.quantity === 1 ? `Remove ${i.name}` : `One fewer ${i.name}`}
                            onClick={() => setQuantity(i.productId, i.variant, i.quantity - 1)}
                          >
                            {i.quantity === 1 ? <TrashIcon size={14} /> : <MinusIcon size={14} />}
                          </button>
                          <span aria-live="polite">{i.quantity}</span>
                          <button
                            className="icon-btn"
                            aria-label={`One more ${i.name}`}
                            onClick={() => setQuantity(i.productId, i.variant, i.quantity + 1)}
                            disabled={i.quantity >= 99}
                          >
                            <PlusIcon size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                    <strong className="cart-line-total">{money(i.price * i.quantity)}</strong>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <button
            className="btn btn-ghost"
            onClick={() => {
              if (window.confirm("Empty your cart?")) clear();
            }}
          >
            Empty cart
          </button>
        </div>

        <aside className="cart-summary">
          <div className="panel">
            <h2>Summary</h2>
            <dl className="cart-totals">
              <div>
                <dt>Items ({count})</dt>
                <dd>{money(subtotal)}</dd>
              </div>
              <div>
                <dt>Delivery &amp; fees</dt>
                <dd className="muted">In the app</dd>
              </div>
              <div className="cart-totals-sum">
                <dt>Subtotal</dt>
                <dd>{money(subtotal)}</dd>
              </div>
            </dl>

            {handoff.status === "ready" ? (
              <Handoff link={handoff} />
            ) : handoff.status === "working" ? (
              <Loader title="Getting your cart ready…" />
            ) : (
              <>
                <button className="btn btn-primary btn-lg btn-block" onClick={start}>
                  <PhoneIcon size={20} /> Check out in the app
                </button>
                {handoff.status === "error" && (
                  <p className="cart-error" role="alert">{handoff.message}</p>
                )}
                <p className="tiny muted cart-fine">
                  Pay with mobile money or card in the Tangerine app. Prices are confirmed at
                  checkout.
                </p>
              </>
            )}
          </div>
          <p className="small muted cart-secure">
            <ShieldIcon size={18} /> Payments are handled securely in the app. We never ask
            for card details on this website.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Handoff({ link }) {
  const [copied, setCopied] = useState(false);
  const [tried, setTried] = useState(false);
  const mobile = isMobile();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", link.url);
    }
  };

  // Android: an intent link opens the app, or the Play Store if it's missing.
  // iOS: the custom scheme. (A link to our own domain stays in Safari.)
  const openHref = isAndroid()
    ? `intent://share/cart/${link.id}#Intent;scheme=tangerine;package=com.intelegance.tangerine;S.browser_fallback_url=${encodeURIComponent(PLAY_URL)};end`
    : link.appUrl;

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(
    `My Tangerine cart: ${link.url}`
  )}`;

  return (
    <div className="handoff fade-in">
      <p className="handoff-ok">
        <CheckIcon /> Your cart is ready
      </p>

      {mobile ? (
        <>
          <a className="btn btn-primary btn-lg btn-block" href={openHref} onClick={() => setTimeout(() => setTried(true), 1500)}>
            Open in the Tangerine app
          </a>
          <p className="tiny muted">It replaces the cart in your app with these items.</p>
          {(tried || isIOS()) && (
            <div className="handoff-get">
              <p className="small">
                <strong>Don't have the app yet?</strong> Install it, then come back here and
                tap “Open in the Tangerine app” again.
              </p>
              <a className="btn btn-outline btn-block" href={storeUrl()} target="_blank" rel="noopener noreferrer">
                Get the Tangerine app
              </a>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="handoff-qr">
            <QR value={link.url} size={176} label="QR code that opens your cart in the Tangerine app" />
            <ol className="small">
              <li>Open your phone's camera</li>
              <li>Point it at the code</li>
              <li>Tap the link: your cart opens in the app</li>
            </ol>
          </div>
          <p className="tiny muted">It replaces the cart in your app with these items.</p>
          <div className="handoff-actions">
            <a className="btn btn-outline btn-sm" href={whatsapp} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={16} /> Send to WhatsApp
            </a>
            <button className="btn btn-outline btn-sm" onClick={copy}>
              <LinkIcon size={16} /> {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          <details className="handoff-noapp">
            <summary className="small">No app yet?</summary>
            <StoreBadges />
          </details>
        </>
      )}
    </div>
  );
}
