import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useCart } from "../lib/cart";
import { links } from "../lib/format";
import Footer from "./Footer";
import Header from "./Header";

function AddedToast() {
  const { lastAdded, count } = useCart();
  const { pathname } = useLocation();
  const [shown, setShown] = useState(null);

  useEffect(() => {
    if (!lastAdded) return;
    setShown(lastAdded);
    const t = setTimeout(() => setShown(null), 3200);
    return () => clearTimeout(t);
  }, [lastAdded]);

  if (!shown || pathname.startsWith("/cart")) return null;
  return (
    <div className="toast" role="status" key={shown.at}>
      <p>
        Added <strong>{shown.name}</strong> · {count} in cart
      </p>
      <Link to={links.cart}>View cart</Link>
    </div>
  );
}

export default function Layout() {
  const { pathname, search } = useLocation();

  // New page: start at the top, like a normal site.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const isHome = pathname === "/";
  return (
    <>
      <a href="#main" className="visually-hidden">Skip to content</a>
      <Header showSearch={!isHome} key={isHome ? "home" : "page"} />
      <main id="main" data-path={pathname + search}>
        <Outlet />
      </main>
      <Footer />
      <AddedToast />
    </>
  );
}
