"use client";

import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Media-query keys shared by every section's gsap.matchMedia() */
export const MOTION = {
  ok: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

/**
 * Scroll to an in-page anchor, going through ScrollSmoother when it is
 * active, and move keyboard focus to the target so screen readers follow.
 */
export const scrollToAnchor = (hash: string) => {
  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;

  const smoother = ScrollSmoother.get();
  const reduce = prefersReducedMotion();

  if (smoother) {
    smoother.scrollTo(target, !reduce, "top top");
  } else {
    gsap.to(window, {
      scrollTo: { y: target, autoKill: true },
      duration: reduce ? 0 : 1.4,
      ease: "power3.inOut",
    });
  }

  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  history.replaceState(null, "", hash);
};
