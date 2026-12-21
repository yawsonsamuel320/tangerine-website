import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { CartProvider } from "./lib/cart";
import Cart from "./pages/Cart";
import Download from "./pages/Download";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Product from "./pages/Product";
import Products from "./pages/Products";
import ShareLink from "./pages/ShareLink";
import { MarketPage, MarketsPage, ShopPage, ShopsPage } from "./pages/Stores";
import Vendors from "./pages/Vendors";

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:shopId/:id" element={<Product />} />
            <Route path="/category/:slug" element={<Products />} />
            <Route path="/shops" element={<ShopsPage />} />
            <Route path="/shops/:id" element={<ShopPage />} />
            <Route path="/markets" element={<MarketsPage />} />
            <Route path="/markets/:id" element={<MarketPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/vendors" element={<Vendors />} />
            <Route path="/download" element={<Download />} />

            {/* Share links (cart, shop, market) that the OS didn't open in the app */}
            <Route path="/share/:kind/:id" element={<ShareLink />} />

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}
