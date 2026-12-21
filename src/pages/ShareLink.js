import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { Loader, QR, SliceMark, StoreBadges } from "../components/Bits";
import { isAndroid, isMobile, links, PLAY_URL, SITE_URL } from "../lib/format";
import { useSeo } from "../lib/seo";
import "./ShareLink.css";

// Link types the app's DeepLinkService understands.
const KINDS = {
  cart: "your shared cart",
  shop: "this shop",
  market: "this market",
};

/**
 * Fallback for https://tangerineshopper.com/share/{cart|shop|market}/{id}.
 *
 * Normally iOS Universal Links / Android App Links open the app directly and
 * this page never loads. It loads when the OS hands the link to the browser
 * instead (in-app browsers like Instagram or Gmail, links opened from Safari
 * itself, or after the user once chose "Open in Safari").
 *
 * On a phone we try the app and offer a download. On a computer, shops and
 * markets open their page on this website; a cart shows a QR code to open
 * it on the phone.
 */
export default function ShareLink() {
  const { kind, id } = useParams();
  const known = Object.prototype.hasOwnProperty.call(KINDS, kind) && !!id;
  const mobile = isMobile();
  const [showDownload, setShowDownload] = useState(false);
  const appUrl = `tangerine://share/${kind}/${encodeURIComponent(id || "")}`;
  const openHref = isAndroid()
    ? `intent://share/${kind}/${encodeURIComponent(id || "")}#Intent;scheme=tangerine;package=com.intelegance.tangerine;S.browser_fallback_url=${encodeURIComponent(PLAY_URL)};end`
    : appUrl;

  useSeo({ title: "Opening Tangerine…", noindex: true });

  useEffect(() => {
    if (!known || !mobile) return;

    window.location.href = openHref;

    // If the app opened, the page is hidden and we stay put. Otherwise show
    // the download link, rather than navigating away while iOS may still be
    // showing its "Open in Tangerine?" prompt.
    const timer = setTimeout(() => {
      if (!document.hidden) setShowDownload(true);
    }, 2500);
    const onHide = () => {
      if (document.hidden) clearTimeout(timer);
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [known, mobile, openHref]);

  if (!known) return <Navigate to="/" replace />;

  // A computer can't run the app: show the shop or market here instead.
  if (!mobile && kind === "shop") return <Navigate to={links.shop(id)} replace />;
  if (!mobile && kind === "market") return <Navigate to={links.market(id)} replace />;

  if (!mobile) {
    return (
      <div className="container share">
        <div className="share-card fade-in">
          <SliceMark size={48} spin={false} />
          <h1 className="h2">Open this cart on your phone</h1>
          <p className="muted">
            Someone shared a Tangerine cart with you. Scan the code with your phone's camera
            to open it in the Tangerine app.
          </p>
          <QR value={`${SITE_URL}/share/cart/${id}`} size={184} label="QR code that opens the shared cart in the Tangerine app" />
          <StoreBadges className="share-badges" />
        </div>
      </div>
    );
  }

  return (
    <div className="container share">
      <Loader full title={`Opening ${KINDS[kind]} in Tangerine…`}>
        <a href={openHref} className="btn btn-primary btn-lg share-open">
          Open in the Tangerine app
        </a>
        {showDownload && (
          <div className="share-dl fade-in">
            <p className="muted">Don't have the app yet? Get it, then open this link again.</p>
            <StoreBadges />
          </div>
        )}
      </Loader>
    </div>
  );
}
