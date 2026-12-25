import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import type { Project } from "./projects";

type Navigate = (href: string) => void;

/** Set before going back to the home page, so it skips the intro and lands on #work. */
export const RETURN_TO_WORK = "return-to-work";

export const projectHref = (project: Project) => `/work/${project.slug}`;

// The overlay lives on <body>, outside ScrollSmoother's transformed content,
// so position: fixed really is fixed and it survives the route change.
let overlay: HTMLDivElement | null = null;
let overlayKind: "expand" | "curtain" | null = null;

const removeOverlay = () => {
  overlay?.remove();
  overlay = null;
  overlayKind = null;
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isPhone = () => window.matchMedia("(max-width: 767px)").matches;

const expandFrom = (source: HTMLElement, project: Project, onDone: () => void) => {
  const rect = source.getBoundingClientRect();
  overlay = document.createElement("div");
  Object.assign(overlay.style, {
    position: "fixed",
    zIndex: "9999",
    top: `${rect.top}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    backgroundImage: `url(${project.image})`,
    backgroundSize: "cover",
    backgroundPosition: "center top",
    borderRadius: getComputedStyle(source).borderRadius,
    pointerEvents: "none",
  });
  document.body.appendChild(overlay);
  overlayKind = "expand";
  gsap.to(overlay, {
    top: 0,
    left: 0,
    width: window.innerWidth,
    height: window.innerHeight,
    borderRadius: 0,
    duration: 1.1,
    ease: "expo.inOut",
    onComplete: onDone,
  });
};

const curtain = (project: Project, onDone: () => void) => {
  overlay = document.createElement("div");
  overlay.className =
    "fixed inset-0 z-[9999] flex items-end justify-between gap-4 bg-black px-5 pb-8 text-[#d5cfbe] md:px-10";
  const name = document.createElement("span");
  name.className =
    "font-archivo-black uppercase leading-[0.85] text-[clamp(3rem,14vw,16rem)] [overflow-wrap:anywhere]";
  name.textContent = project.name;
  const number = document.createElement("span");
  number.className = "font-hand text-sm";
  number.textContent = `(${project.number})`;
  overlay.append(name, number);
  document.body.appendChild(overlay);
  overlayKind = "curtain";
  gsap.fromTo(
    overlay,
    { clipPath: "inset(100% 0% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.inOut", onComplete: onDone },
  );
};

/**
 * Open a project page. On a computer the picture grows from `source` to fill the
 * screen; on a phone (or with no visible source) a curtain with the name slides up.
 */
export const openProject = (project: Project, source: HTMLElement | null, navigate: Navigate) => {
  const href = projectHref(project);
  if (overlay || reducedMotion()) {
    navigate(href);
    return;
  }
  const visible = source && source.getBoundingClientRect().width > 0;
  if (visible && !isPhone()) expandFrom(source, project, () => navigate(href));
  else curtain(project, () => navigate(href));
};

/** Plain beige curtain, used to go back to the home page. */
export const leaveTo = (href: string, navigate: Navigate) => {
  if (overlay || reducedMotion()) {
    navigate(href);
    return;
  }
  overlay = document.createElement("div");
  overlay.className = "fixed inset-0 z-[9999] bg-[#d5cfbe]";
  document.body.appendChild(overlay);
  overlayKind = "curtain";
  gsap.fromTo(
    overlay,
    { clipPath: "inset(0% 0% 100% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut", onComplete: () => navigate(href) },
  );
};

/** Called by the page that was navigated to, once it is on screen. */
export const finishTransition = ({ resetScroll = true } = {}) => {
  if (resetScroll) {
    ScrollSmoother.get()?.scrollTo(0, false);
    window.scrollTo(0, 0);
  }
  if (!overlay) return;

  const current = overlay;
  if (overlayKind === "expand") {
    gsap.to(current, { autoAlpha: 0, duration: 0.5, delay: 0.15, ease: "power2.out", onComplete: removeOverlay });
    return;
  }
  gsap.to(current, {
    clipPath: "inset(0% 0% 100% 0%)",
    duration: 0.9,
    delay: 0.1,
    ease: "expo.inOut",
    onComplete: removeOverlay,
  });
};
