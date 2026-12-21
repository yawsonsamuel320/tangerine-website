import { useState } from "react";
import { Link } from "react-router-dom";
import { useCatalog } from "../lib/catalog";
import { INSTAGRAM_URL, SNAPCHAT_URL, WHATSAPP_URL, links } from "../lib/format";
import { InstagramIcon, SnapchatIcon, WhatsAppIcon } from "./Icons";
import "./Footer.css";

const LIMIT = 17;

export default function Footer() {
  const { catalog } = useCatalog();
  const [tab, setTab] = useState(0);

  // Airbnb's "Inspiration for future getaways": a name and a grey subtitle.
  const tabs = catalog
    ? [
        {
          label: "Popular categories",
          more: links.products,
          items: catalog.categories.map((c) => ({
            to: links.category(c.slug),
            name: c.name,
            sub: `${c.count} product${c.count === 1 ? "" : "s"}`,
          })),
        },
        {
          label: "Markets & malls",
          more: links.markets,
          items: catalog.markets.map((m) => ({
            to: links.market(m.id),
            name: m.name,
            sub: `${m.isMall ? "Mall" : "Market"} delivery`,
          })),
        },
        {
          label: "Shops",
          more: links.shops,
          items: catalog.shops.map((s) => ({
            to: links.shop(s.id),
            name: s.name,
            sub: s.category || catalog.market(s.marketId)?.name || "Shop",
          })),
        },
      ]
    : [];

  return (
    <footer className="site-footer">
      <div className="container">
        {tabs.length > 0 && (
          <section className="footer-explore" aria-labelledby="footer-explore-title">
            <h2 id="footer-explore-title" className="h2">Explore Tangerine</h2>
            <div className="footer-tabs" role="tablist">
              {tabs.map((t, i) => (
                <button
                  key={t.label}
                  role="tab"
                  id={`ftab-${i}`}
                  aria-selected={tab === i}
                  aria-controls={`fpanel-${i}`}
                  className={`footer-tab${tab === i ? " is-active" : ""}`}
                  onClick={() => setTab(i)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {tabs.map((t, i) => (
              <ul
                key={t.label}
                id={`fpanel-${i}`}
                role="tabpanel"
                aria-labelledby={`ftab-${i}`}
                className="footer-links"
                hidden={tab !== i}
              >
                {t.items.slice(0, LIMIT).map((it) => (
                  <li key={it.to}>
                    <Link to={it.to}>
                      <strong>{it.name}</strong>
                      <span>{it.sub}</span>
                    </Link>
                  </li>
                ))}
                {t.items.length > LIMIT && (
                  <li>
                    <Link to={t.more} className="footer-more">Show all</Link>
                  </li>
                )}
              </ul>
            ))}
          </section>
        )}

        <div className="footer-cols">
          <div>
            <h2 className="footer-title">Shop</h2>
            <ul>
              <li><Link to={links.products}>All products</Link></li>
              <li><Link to={links.shops}>Shops</Link></li>
              <li><Link to={links.markets}>Markets &amp; malls</Link></li>
              <li><Link to={links.cart}>Your cart</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="footer-title">Sell</h2>
            <ul>
              <li><Link to={links.vendors}>Become a vendor</Link></li>
              <li><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Talk to our team</a></li>
            </ul>
          </div>
          <div>
            <h2 className="footer-title">Tangerine</h2>
            <ul>
              <li><Link to={links.download}>Download the app</Link></li>
              <li><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Contact us on WhatsApp</a></li>
              <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="small">
            © {new Date().getFullYear()} Tangerine · Market to doorstep in Accra, Ghana
          </p>
          <div className="footer-social">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Tangerine on Instagram">
              <InstagramIcon />
            </a>
            <a href={SNAPCHAT_URL} target="_blank" rel="noopener noreferrer" aria-label="Tangerine on Snapchat">
              <SnapchatIcon />
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="Chat with Tangerine on WhatsApp">
              <WhatsAppIcon />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
