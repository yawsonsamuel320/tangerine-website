import { Link } from "react-router-dom";
import { StoreBadges } from "../components/Bits";
import { ChartIcon, PhoneIcon, ShieldIcon, StoreIcon, TruckIcon, WhatsAppIcon } from "../components/Icons";
import { WHATSAPP_URL, links } from "../lib/format";
import { useSeo } from "../lib/seo";
import girlImg from "../assets/img/girl-in-cart.webp";
import phoneImg from "../assets/img/phone-in-hand.webp";
import "./Home.css";
import "./Vendors.css";

export default function Vendors() {
  useSeo({
    title: "Sell on Tangerine: become a vendor in Accra | Tangerine",
    description:
      "Own a shop, stall or mini mart in Accra? Sell on Tangerine. Get your own shop page, reach customers across Accra and let us handle delivery. Sign up free in the app.",
    path: links.vendors,
  });

  return (
    <>
      <section className="container vhero">
        <div className="vhero-copy fade-in">
          <h1 className="display">Your stall, open to all of Accra</h1>
          <p className="lead">
            Sell your products on Tangerine. Customers order from their phones, and we
            collect from you and deliver to their door.
          </p>
          <div className="split-actions">
            <a href="#start" className="btn btn-primary btn-lg">Start selling</a>
            <Link to={links.shops} className="btn btn-outline btn-lg">See shops on Tangerine</Link>
          </div>
        </div>
        <div className="vhero-art">
          <img src={girlImg} alt="A happy Tangerine shopper sitting in a shopping trolley" width="720" height="1080" fetchPriority="high" />
        </div>
      </section>

      <section className="container">
        <div className="banner narrow">
          <img className="banner-art" src={phoneImg} alt="" loading="lazy" width="600" height="898" />
          <div>
            <h2 className="h3">Curious about selling?</h2>
            <p>Ask our team anything on WhatsApp before you sign up.</p>
          </div>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn btn-dark">
            <WhatsAppIcon size={18} /> Let's talk
          </a>
        </div>
      </section>

      <section className="container section-lg">
        <h2 className="display center how-title">Why sell on Tangerine</h2>
        <ul className="features features-4">
          <li>
            <span className="tile-icon"><StoreIcon /></span>
            <h3 className="h3">Your own online shop</h3>
            <p className="muted">
              A shop page with your products, prices, hours and reviews, in the app and on this
              website.
            </p>
          </li>
          <li>
            <span className="tile-icon"><TruckIcon /></span>
            <h3 className="h3">We handle delivery</h3>
            <p className="muted">No riders to find. We pick up orders from your shop and deliver them.</p>
          </li>
          <li>
            <span className="tile-icon"><ChartIcon /></span>
            <h3 className="h3">Run it from your phone</h3>
            <p className="muted">Change prices and stock in seconds. New orders show up as they come in.</p>
          </li>
          <li>
            <span className="tile-icon"><ShieldIcon /></span>
            <h3 className="h3">Checked and trusted</h3>
            <p className="muted">Our team checks every shop before it goes live, so customers buy with confidence.</p>
          </li>
        </ul>
      </section>

      <section id="start" className="container section-lg vstart">
        <h2 className="display center">Set up in a few minutes</h2>
        <p className="lead center vstart-lead">Everything happens in the Tangerine app.</p>
        <ol className="vsteps narrow">
          <li>
            <strong>Download the Tangerine app</strong>
            <span className="muted">Free on iPhone and Android.</span>
          </li>
          <li>
            <strong>Go to Account, then Become a vendor</strong>
            <span className="muted">
              Tell us about your store, where it is (pick your market or mall), and how to reach you.
            </span>
          </li>
          <li>
            <strong>We check your shop</strong>
            <span className="muted">Our team checks your details before your shop goes live.</span>
          </li>
          <li>
            <strong>Add your products and start selling</strong>
            <span className="muted">Your shop goes live and orders start coming in.</span>
          </li>
        </ol>
        <div className="vstart-badges">
          <StoreBadges />
        </div>
      </section>

      <section className="container vcta-wrap">
        <div className="vcta">
          <span className="tile-icon"><PhoneIcon /></span>
          <h2 className="h1">Already shopping on Tangerine?</h2>
          <p className="lead">
            Sell with the same account. Open the app, go to Account, and tap Become a vendor.
          </p>
          <Link to={links.download} className="btn btn-dark btn-xl">Get the app</Link>
        </div>
      </section>
    </>
  );
}
