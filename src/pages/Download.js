import { useEffect, useState } from "react";
import { Loader, QR, StoreBadges } from "../components/Bits";
import { CheckIcon } from "../components/Icons";
import { APP_STORE_URL, PLAY_URL, SITE_URL, isAndroid, isIOS, links } from "../lib/format";
import { useSeo } from "../lib/seo";
import appImg from "../assets/img/app-screen.webp";
import "./Download.css";

// /download/ is the link printed on flyers and in QR codes. Phones go
// straight to their store (the pre-rendered page also does this before the
// app's JavaScript loads); computers get a QR code to scan.
export default function Download() {
  const target = isAndroid() ? PLAY_URL : isIOS() ? APP_STORE_URL : null;
  const [slow, setSlow] = useState(false);

  useSeo({
    title: "Download the Tangerine app for iPhone & Android",
    description:
      "Get the Tangerine app: shop markets, malls and local shops in Accra and get it delivered to your door. Free on the App Store and Google Play.",
    path: links.download,
  });

  useEffect(() => {
    if (!target) return;
    window.location.replace(target);
    const t = setTimeout(() => setSlow(true), 2500);
    return () => clearTimeout(t);
  }, [target]);

  if (target) {
    return (
      <div className="container">
        <Loader full title={`Opening the ${isIOS() ? "App Store" : "Play Store"}…`}>
          {slow && (
            <div className="fade-in dl-slow">
              <p className="muted">Taking a while? Tap below.</p>
              <StoreBadges />
            </div>
          )}
        </Loader>
      </div>
    );
  }

  return (
    <div className="container dl">
      <div className="dl-copy fade-in">
        <h1 className="display">
          Get the Tangerine app
        </h1>
        <p className="lead">
          Markets, malls and local shops in Accra, delivered to your door. Free on iPhone and
          Android.
        </p>
        <ul className="dl-points">
          <li><CheckIcon /> Shop hundreds of products from real shops</li>
          <li><CheckIcon /> Pay with mobile money or card</li>
          <li><CheckIcon /> Track your delivery live</li>
        </ul>
        <div className="dl-qr">
          <QR value={`${SITE_URL}/download/`} size={132} label="QR code to download the Tangerine app" />
          <div>
            <p className="h3">Scan with your phone</p>
            <p className="small muted">
              Point your camera at the code. It takes you to the right store for your phone.
            </p>
          </div>
        </div>
        <StoreBadges />
      </div>
      <div className="dl-art" aria-hidden="true">
        <div className="dl-art-bg" />
        <img src={appImg} alt="" width="480" height="876" />
      </div>
    </div>
  );
}
