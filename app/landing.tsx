"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import DrawSVGPlugin from "gsap/DrawSVGPlugin";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import RollLink from "./components/RollLink";
import { RETURN_TO_WORK } from "./lib/pageTransition";
import { MOTION, prefersReducedMotion } from "./lib/motion";

gsap.registerPlugin(SplitText, DrawSVGPlugin, ScrollTrigger, ScrollToPlugin);

const navItems = [
  { name: "About", href: "#about" },
  { name: "Work", href: "#work" },
  { name: "Skills", href: "#skills" },
  { name: "Contact", href: "#contact" },
];

/** A word inside a clipping mask, so it can rise into view. */
const Word = ({ children }: { children: React.ReactNode }) => (
  <span className="-mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-bottom">
    <span className="hero-word inline-block">{children}</span>
  </span>
);

const Landing = ({ setIsDone }: { setIsDone: (done: boolean) => void }) => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.ok, () => {
        const letters = gsap.utils.toArray<SVGPathElement>(".sig-path");
        const tagline = { words: gsap.utils.toArray<HTMLElement>(".hero-word") };
        const correction = SplitText.create(".hero-correction", {
          type: "chars",
          mask: "chars",
        });

        // ---- lock scrolling for the (short) intro ----
        const smoother = ScrollSmoother.get();
        const lock = (on: boolean) => {
          if (smoother) smoother.paused(on);
          else document.documentElement.style.overflow = on ? "hidden" : "";
        };
        lock(true);

        letters.forEach((path) => {
          const length = path.getTotalLength();
          // offset past the end so no sliver of stroke shows before drawing
          gsap.set(path, {
            strokeDasharray: `${length} ${length + 20}`,
            strokeDashoffset: length + 10,
            autoAlpha: 0,
          });
        });
        gsap.set(".hero-reveal", { autoAlpha: 1 });

        const intro = gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => {
            removeSkip();
            lock(false);
            setIsDone(true);
            buildScrollOut();
          },
        });

        intro
          .set(letters, { autoAlpha: 1, stagger: 0.18 }, 0)
          .to(
            letters,
            {
              strokeDashoffset: 0,
              duration: 1.1,
              ease: "power2.inOut",
              stagger: 0.18,
            },
            0,
          )
          .from(
            tagline.words,
            { yPercent: 110, duration: 0.7, stagger: 0.04 },
            0.5,
          )
          .from("#hero-scribble", { drawSVG: 0, duration: 0.45 }, 1.35)
          .from(
            correction.chars,
            { yPercent: 110, duration: 0.5, stagger: 0.03 },
            1.6,
          )
          .from(
            "#hero-line",
            { scaleX: 0, duration: 1.2, ease: "power3.inOut" },
            0.6,
          )
          .from(
            ".hero-fade",
            { autoAlpha: 0, y: 14, duration: 0.7, stagger: 0.06 },
            1.3,
          );

        // Returning visitors shouldn't be held hostage by an intro:
        // any input fast-forwards it.
        const skip = () => intro.timeScale(5);
        const events = ["wheel", "touchstart", "keydown", "pointerdown"];
        events.forEach((e) =>
          window.addEventListener(e, skip, { passive: true, once: true }),
        );
        const removeSkip = () =>
          events.forEach((e) => window.removeEventListener(e, skip));

        const buildScrollOut = () => {
          gsap
            .timeline({
              defaults: { ease: "power2.out" },
              scrollTrigger: {
                trigger: root.current,
                start: "top top",
                end: "+=900",
                scrub: 1,
                pin: true,
              },
            })
            .to(".hero-fade", { autoAlpha: 0, y: 20, stagger: 0.04 })
            .to("#hero-line", { scaleX: 0 }, "<")
            .to(correction.chars, { yPercent: 110, stagger: 0.02 }, "<0.1")
            .to("#hero-scribble", { drawSVG: "0%" }, "<")
            .to(tagline.words, { yPercent: 110, stagger: 0.02 }, "<")
            .to(letters, {
              strokeDashoffset: (_i, target: SVGPathElement) =>
                target.getTotalLength() + 10,
              duration: 1.4,
              ease: "power1.in",
              stagger: { each: 0.25, from: "end" },
            })
            .to(root.current, {
              backgroundColor: "#d5cfbe",
              duration: 1.2,
            })
            .to("#page", {
              backgroundColor: "#d5cfbe",
              duration: 1.2,
            }, "<");

          ScrollTrigger.refresh();
        };

        // Back from a project page: no intro, go straight to the finished hero
        // (the Projects section then scrolls itself into view).
        if (sessionStorage.getItem(RETURN_TO_WORK)) intro.progress(1);

        return () => {
          removeSkip();
          lock(false);
        };
      });

      // Reduced motion: everything is simply there.
      mm.add(MOTION.reduce, () => {
        gsap.set(".hero-reveal, .hero-fade, .sig-path", { autoAlpha: 1 });
        setIsDone(true);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <header
      ref={root}
      id="landing"
      className="relative flex h-svh min-h-[560px] w-screen flex-col overflow-hidden bg-black px-5 text-white md:px-10"
    >
      <h1 className="sr-only">Eyad Elgendy, creative front-end developer</h1>

      {/* Top bar */}
      <div className="flex items-start justify-between gap-6 pt-12 md:pt-14">
        <p className="hero-reveal invisible font-cursive text-[15px] leading-snug md:text-lg">
          <span className="sr-only">
            A not-so-quiet developer bringing ideas to life
          </span>
          <span aria-hidden="true">
            <Word>A</Word>{" "}
            <span className="relative inline-block">
              <Word>quiet</Word>
              <svg
                className="pointer-events-none absolute -inset-x-1 top-1/2 h-[1.1em] w-[calc(100%+0.5rem)] -translate-y-1/2"
                viewBox="0 0 574 302"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden="true"
              >
                <path
                  id="hero-scribble"
                  d="M434.57 0.491211L37.5703 75.4912H472.07L37.5703 165.491H472.07L0.0703125 232.491L472.07 262.491L0.0703125 318.991"
                  stroke="#2e78ff"
                  strokeWidth="34"
                />
              </svg>
              <span className="hero-correction absolute -top-[1.35em] left-0 whitespace-nowrap text-[#2e78ff]">
                not-so quiet
              </span>
            </span>{" "}
            {"developer bringing ideas to life".split(" ").map((word) => (
              <span key={word}>
                <Word>{word}</Word>{" "}
              </span>
            ))}
          </span>
        </p>

        <div className="hero-fade invisible hidden text-right font-mono text-[11px] uppercase tracking-[0.18em] text-white/70 sm:block">
          <p className="flex items-center justify-end gap-2 text-white">
            <span className="pulse-dot relative inline-block h-1.5 w-1.5 rounded-full bg-[#4ade80] text-[#4ade80]" />
            Available for work
          </p>
          <p className="mt-1">Based in Egypt</p>
        </div>
      </div>

      {/* Signature */}
      <div className="flex flex-1 flex-col items-center justify-center">
        <svg
          className="w-[min(88vw,1000px)]"
          viewBox="0 0 1000 300"
          aria-hidden="true"
          focusable="false"
        >
          <g
            fill="none"
            stroke="white"
            strokeWidth="8"
          >
            <path
              className="sig-path invisible"
              d="M 55 72 C 145 42, 205 28, 285 18 M 120 55 C 108 82, 94 119, 88 151 C 82 184, 91 210, 120 218 C 155 228, 202 211, 270 194 M 82 142 C 135 127, 184 115, 231 105"
            />
            <path
              className="sig-path invisible"
              d="M 330 55 C 319 82, 321 111, 338 126 C 355 141, 379 138, 401 119 C 425 98, 445 68, 461 39 C 469 25, 476 20, 480 26 C 485 35, 474 62, 461 86 C 444 119, 425 153, 405 184 C 388 210, 372 235, 358 264"
            />
            <path
              className="sig-path invisible"
              d="M 475 196 C 493 163, 517 125, 542 91 C 563 62, 583 37, 597 25 C 606 17, 611 22, 609 36 C 604 69, 593 111, 583 151 C 575 182, 570 211, 565 236 M 508 143 C 548 137, 590 131, 639 132"
            />
            <path
              className="sig-path invisible"
              d="M 665 42 C 710 31, 763 29, 810 32 C 850 35, 883 46, 900 65 C 919 87, 912 113, 888 132 C 862 153, 827 166, 786 175 C 746 184, 706 189, 672 188 C 651 187, 642 180, 646 172 C 651 162, 669 156, 694 151 C 731 143, 776 137, 824 136 C 867 135, 909 139, 956 143"
            />
          </g>
        </svg>
        <p className="hero-fade invisible mt-4 flex flex-wrap justify-center gap-x-2 gap-y-1 px-4 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-white/70 md:text-xs">
          <span className="whitespace-nowrap">Creative front-end developer</span>
          <span aria-hidden="true" className="hidden text-[#2e78ff] sm:inline">/</span>
          <span className="whitespace-nowrap">Motion-led websites</span>
        </p>
      </div>

      {/* Bottom bar */}
      <div className="pb-6 md:pb-8">
        <div
          id="hero-line"
          className="h-px w-full origin-left bg-white/60"
          aria-hidden="true"
        />
        <div className="mt-5 grid grid-cols-2 items-center gap-y-4 font-mono text-[11px] uppercase tracking-[0.18em] md:grid-cols-3">
          <p className="hero-fade invisible text-white/60">©2026 Portfolio</p>
          <nav
            aria-label="Primary"
            className="col-span-2 row-start-1 md:col-span-1 md:row-auto"
          >
            <ul className="flex justify-center gap-4 font-hand text-xs font-bold sm:gap-6 sm:text-sm md:gap-8">
              {navItems.map((item) => (
                <li key={item.href} className="hero-fade invisible">
                  <RollLink
                    href={item.href}
                    label={item.name}
                    onClick={(event) => {
                      event.preventDefault();
                      gsap.to(window, {
                        scrollTo: item.href,
                        duration: prefersReducedMotion() ? 0 : 2,
                        ease: "power2.out",
                      });
                    }}
                  />
                </li>
              ))}
            </ul>
          </nav>
          <p className="hero-fade invisible col-start-2 text-right text-white/60 md:col-start-3">
            Scroll <span aria-hidden="true">↓</span>
          </p>
        </div>
      </div>
    </header>
  );
};

export default Landing;
