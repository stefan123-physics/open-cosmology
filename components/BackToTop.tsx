"use client";
import { useEffect, useState } from "react";

/**
 * "Back to top": a round button in the bottom-right corner that appears once the reader has scrolled more than a
 * screen and a half down. It takes its colours from the theme variables (--card, --accent, --control), so it matches
 * the university and High School palettes, light and dark, and high contrast without its own colour rules. It stays
 * away in focus mode and while the phone menu is open, moves up above the read-aloud player, scrolls smoothly unless
 * the reader asked for less motion, and then moves keyboard focus to the page's heading, so the next Tab starts
 * from the top instead of from the bottom of the page.
 */
export function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => {
      const html = document.documentElement;
      const hide = html.dataset.focusActive === "true" || html.dataset.menuOpen === "true";
      setShown(!hide && window.scrollY > window.innerHeight * 1.5);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // Focus mode and the phone menu change attributes on <html> without scrolling.
    const watch = new MutationObserver(update);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-focus-active", "data-menu-open"] });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      watch.disconnect();
    };
  }, []);

  const toTop = () => {
    const html = document.documentElement;
    const still =
      html.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    const target = document.querySelector<HTMLElement>("main h1") ?? document.getElementById("main");
    if (target) {
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  };

  // While hidden the button is inert: out of the tab order and invisible to screen readers.
  return (
    <button
      type="button"
      className="to-top"
      data-shown={shown ? "" : undefined}
      data-noread
      inert={!shown}
      aria-label="Back to top"
      title="Back to top"
      onClick={toTop}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </button>
  );
}
