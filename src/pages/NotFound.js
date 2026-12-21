import { Link } from "react-router-dom";
import { SliceMark } from "../components/Bits";
import SearchBar from "../components/SearchBar";
import { links } from "../lib/format";
import { useSeo } from "../lib/seo";

export default function NotFound({ what }) {
  useSeo({ title: "Page not found | Tangerine", noindex: true });
  return (
    <div className="container" style={{ textAlign: "center", padding: "72px 0" }}>
      <div style={{ display: "inline-block", marginBottom: 16 }}>
        <SliceMark size={64} spin={false} />
      </div>
      <h1 className="h1">
        {what ? `We couldn't find that ${what}` : "We couldn't find that page"}
      </h1>
      <p className="lead" style={{ margin: "12px auto 28px", maxWidth: 520 }}>
        {what
          ? `It may have been removed, or the ${what} isn't on Tangerine any more.`
          : "The link may be old, or the page has moved."}{" "}
        Try a search instead:
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <SearchBar />
      </div>
      <p style={{ marginTop: 28 }}>
        <Link to="/" className="link">Go to the home page</Link>
        {" · "}
        <Link to={links.products} className="link">Browse products</Link>
      </p>
    </div>
  );
}
