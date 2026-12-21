import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useCart } from "../lib/cart";
import { links } from "../lib/format";
import { CartIcon, CloseIcon, MenuIcon } from "./Icons";
import SearchBar from "./SearchBar";
import "./Header.css";

const NAV = [
  { to: links.products, label: "Products" },
  { to: links.shops, label: "Shops" },
  { to: links.markets, label: "Markets & malls" },
];

export default function Header({ showSearch = true }) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [open]);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="container header-inner">
        <Link to="/" className="header-logo" aria-label="Tangerine home">
          <img
            src="/assets/images/logo/tangerine-logo.png"
            alt="Tangerine"
            width="134"
            height="25"
          />
        </Link>

        {showSearch ? (
          <div className="header-search">
            <SearchBar compact />
          </div>
        ) : (
          <nav className="header-nav" aria-label="Browse">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="header-nav-link">
                {n.label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="header-actions">
          <Link to={links.vendors} className="header-pill hide-sm">
            Become a vendor
          </Link>
          <Link to={links.cart} className="header-cart" aria-label={`Cart, ${count} items`}>
            <CartIcon />
            {count > 0 && <span className="header-cart-count">{count > 99 ? "99+" : count}</span>}
          </Link>
          <Link to={links.download} className="btn btn-primary header-cta hide-sm">
            Get the app
          </Link>
          <button
            className="header-menu-btn"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="container header-search-mobile">
          <SearchBar compact />
        </div>
      )}

      {open && (
        <div className="menu-sheet fade-in" role="dialog" aria-label="Menu">
          <nav className="container">
            <ul>
              <li><Link to="/">Home</Link></li>
              {NAV.map((n) => (
                <li key={n.to}><Link to={n.to}>{n.label}</Link></li>
              ))}
              <li><Link to={links.cart}>Your cart{count ? ` (${count})` : ""}</Link></li>
            </ul>
            <hr className="divider" />
            <ul>
              <li><Link to={links.vendors}>Become a vendor</Link></li>
              <li><Link to={links.download}>Download the app</Link></li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
