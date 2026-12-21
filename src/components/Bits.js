import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import { APP_STORE_URL, PLAY_URL } from "../lib/format";
import { AppleLogo, ChevronRight, PlayLogo } from "./Icons";
import "./Bits.css";

export function StoreBadges({ className = "" }) {
  return (
    <div className={`store-badges ${className}`}>
      <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="store-badge">
        <AppleLogo size={26} />
        <span>
          <small>Download on the</small>
          <strong>App Store</strong>
        </span>
      </a>
      <a href={PLAY_URL} target="_blank" rel="noopener noreferrer" className="store-badge">
        <PlayLogo size={22} />
        <span>
          <small>GET IT ON</small>
          <strong>Google Play</strong>
        </span>
      </a>
    </div>
  );
}

/** A QR code as inline SVG. */
export function QR({ value, size = 168, label }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let alive = true;
    QRCode.toString(value, {
      type: "svg",
      margin: 0,
      errorCorrectionLevel: "M",
      color: { dark: "#222222", light: "#ffffff" },
    }).then((s) => alive && setSvg(s));
    return () => {
      alive = false;
    };
  }, [value]);

  return (
    <div
      className="qr"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label || "QR code"}
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}

/** The tangerine slice, spinning gently. */
export function SliceMark({ size = 56, spin = true }) {
  return (
    <svg
      className={spin ? "slice spin" : "slice"}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill="#ff9100" />
      <circle cx="32" cy="32" r="24.5" fill="#fff" />
      <g fill="#ff9100">
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            d="M32 32 L32 10.5 A21.5 21.5 0 0 1 47.2 16.8 Z"
            transform={`rotate(${i * 45} 32 32)`}
            stroke="#fff"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ))}
      </g>
      <circle cx="32" cy="32" r="3" fill="#fff" />
    </svg>
  );
}

/** Full-area branded loading state. */
export function Loader({ title, children, full = false }) {
  return (
    <div className={`loader${full ? " loader-full" : ""}`} role="status" aria-live="polite">
      <div className="loader-mark">
        <span className="loader-ring" />
        <SliceMark />
      </div>
      {title && <p className="h3">{title}</p>}
      {children}
    </div>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="crumbs">
      <ol>
        {items.map((it, i) => (
          <li key={i}>
            {it.to && i < items.length - 1 ? (
              <Link to={it.to}>{it.label}</Link>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined}>{it.label}</span>
            )}
            {i < items.length - 1 && <ChevronRight size={12} />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function EmptyState({ icon, title, children, action }) {
  return (
    <div className="empty fade-in">
      {icon && <div className="empty-icon">{icon}</div>}
      <h2 className="h2">{title}</h2>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}

export function LoadError({ onRetry }) {
  return (
    <EmptyState title="We couldn't load the shops right now">
      Check your connection and try again.
      <br />
      <button className="btn btn-dark" style={{ marginTop: 20 }} onClick={onRetry}>
        Try again
      </button>
    </EmptyState>
  );
}
