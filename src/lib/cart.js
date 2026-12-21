import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from "react";

// The web cart lives in localStorage. Checkout happens in the app: the cart
// is handed over as a shared cart (see handoff.js), in the same item shape
// the app's CartItem.fromMap reads.

const KEY = "tangerine.cart.v1";
const MAX_QTY = 99;

const keyOf = (productId, variant) => `${productId}::${variant || ""}`;

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((i) => i && i.productId && i.quantity > 0) : [];
  } catch {
    return [];
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(read);
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* private mode or full: the cart still works for this visit */
    }
  }, [items]);

  // Another tab changed the cart.
  useEffect(() => {
    const onStorage = (e) => e.key === KEY && setItems(read());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((product, shop, quantity = 1, variant = null) => {
    setItems((prev) => {
      const k = keyOf(product.id, variant);
      const found = prev.find((i) => keyOf(i.productId, i.variant) === k);
      if (found) {
        return prev.map((i) =>
          i === found ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          vendorId: product.shopId,
          vendorName: shop?.name || "",
          name: product.name,
          imageUrl: product.imageUrl || "",
          price: product.price,
          typicalPrice: product.typicalPrice || null,
          quantity: Math.min(MAX_QTY, quantity),
          variant,
          noProcessingFee: !!product.noProcessingFee,
          productGroupId: product.productGroupId || null,
        },
      ];
    });
    setLastAdded({ name: product.name, at: Date.now() });
  }, []);

  const setQuantity = useCallback((productId, variant, quantity) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => keyOf(i.productId, i.variant) !== keyOf(productId, variant))
        : prev.map((i) =>
            keyOf(i.productId, i.variant) === keyOf(productId, variant)
              ? { ...i, quantity: Math.min(MAX_QTY, quantity) }
              : i
          )
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const qtyOf = (productId) =>
      items.filter((i) => i.productId === productId).reduce((s, i) => s + i.quantity, 0);
    return { items, count, subtotal, add, setQuantity, clear, qtyOf, lastAdded };
  }, [items, add, setQuantity, clear, lastAdded]);

  return createElement(CartContext.Provider, { value }, children);
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart outside CartProvider");
  return ctx;
}
