import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "./Icons";

/**
 * A titled, sideways-scrolling row of cards: Airbnb's "Homes in Tema".
 * The title links to the full list; arrows page through on desktop,
 * and phones swipe with the next card peeking in.
 */
export default function Row({ title, subtitle, to, stores = false, children, label }) {
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    });
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update, children]);

  const page = (dir) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  return (
    <section className="container row" aria-label={label || title}>
      <div className="section-head">
        <div>
          <h2 className="h2 section-head-title">
            {to ? (
              <Link to={to} className="section-head-link">
                {title}
                <span className="icon-btn icon-btn-soft" aria-hidden="true">
                  <ArrowRight size={14} />
                </span>
              </Link>
            ) : (
              title
            )}
          </h2>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        <div className="section-head-nav">
          <button
            className="icon-btn"
            onClick={() => page(-1)}
            disabled={edges.start}
            aria-label={`Previous ${title}`}
          >
            <ChevronLeft size={12} />
          </button>
          <button
            className="icon-btn"
            onClick={() => page(1)}
            disabled={edges.end}
            aria-label={`More ${title}`}
          >
            <ChevronRight size={12} />
          </button>
        </div>
      </div>
      <div
        ref={track}
        className={`row-track${stores ? " row-track-stores" : ""}`}
        onScroll={update}
      >
        {children}
      </div>
    </section>
  );
}
