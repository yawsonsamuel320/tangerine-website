import { useEffect } from "react";
import { useParams } from "react-router-dom";

export default function ShareCart() {
  const { cartId } = useParams();

  useEffect(() => {
    // Try open app via deep link
    window.location.href = `tangerine://share/cart/${cartId}`;

    // fallback to download page after 2 seconds
    const timer = setTimeout(() => {
      window.location.href = "/download";
    }, 2000);

    return () => clearTimeout(timer);
  }, [cartId]);

  return (
    <div style={{ padding: 20 }}>
      Opening Tangerine app...
    </div>
  );
}