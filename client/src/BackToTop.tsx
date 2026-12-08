// "Top" button (Faiz, 2026-12-04: "top wala btn banao"; moved
// into the footer 2026-12-05: "top wala btn footer ma ho na
// chaya") — a Back-to-Top button that sits in the footer of the
// long pages (Dashboard, Admin Panel, Roadmap) instead of
// floating over the page. Styled by .back-to-top-btn in
// theme.css, in the portal's Light theme like every other
// control.
//
// The app renders inside the shell's own scrolling container, so
// its click scrolls every candidate scroller (window, the shell
// root, the document, and the last element seen scrolling) back
// to the top.

import { useEffect, useRef } from "react";

export function BackToTop() {
  const lastScroller = useRef<Element | null>(null);

  useEffect(() => {
    function onScroll(e: Event) {
      const t = e.target;
      if (t instanceof Element && t.scrollTop > 0) {
        lastScroller.current = t;
      }
    }
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    return () =>
      document.removeEventListener("scroll", onScroll, { capture: true });
  }, []);

  function goTop() {
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // ignore
    }
    try {
      lastScroller.current?.scrollTo({ top: 0, behavior: "smooth" });
      document
        .querySelector<HTMLElement>(".hatch-space-root")
        ?.scrollTo({ top: 0, behavior: "smooth" });
      document.scrollingElement?.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // ignore
    }
  }

  return (
    <button
      type="button"
      className="back-to-top-btn"
      aria-label="Back to top"
      onClick={goTop}
    >
      <span aria-hidden="true">⬆</span> Top
    </button>
  );
}
