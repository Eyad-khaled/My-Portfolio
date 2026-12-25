"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { finishTransition, openProject, RETURN_TO_WORK } from "./lib/pageTransition";
import { projects } from "./lib/projects";

gsap.registerPlugin(ScrollTrigger, SplitText);

const STRIP_COLLAPSED = "84px"; // a band of the screenshot with the name over it

/** Desktop: a typographic index; the screenshot follows the cursor and wipes in per row. */
const HoverIndex = () => {
  const wrap = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const layerOrder = useRef(1);
  const router = useRouter();

  useGSAP(
    () => {
      gsap.set(preview.current, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
      // Each row rises in as soon as it enters the screen, instead of waiting for the whole
      // list. The (untransformed) <li> is the trigger so the hidden row's offset doesn't delay it.
      // Explicit end values: this section mounts while the intro is refreshing ScrollTrigger.
      gsap.set(".hi-row", { yPercent: 100, y: 0, autoAlpha: 0 });
      ScrollTrigger.batch(".hi-item", {
        start: "top bottom-=40",
        once: true,
        onEnter: (items) =>
          gsap.to(
            items.map((item) => item.querySelector(".hi-row")),
            { yPercent: 0, autoAlpha: 1, stagger: 0.05, duration: 0.7, ease: "power4.out" },
          ),
      });
    },
    { scope: wrap },
  );

  const follow = (event: React.PointerEvent) => {
    if (!wrap.current) return;
    const rect = wrap.current.getBoundingClientRect();
    gsap.to(preview.current, {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      duration: 0.6,
      ease: "power3.out",
    });
  };

  const show = (index: number) => {
    setActive(index);
    gsap.to(preview.current, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "power3.out" });
    const layer = preview.current?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (!layer) return;
    gsap.fromTo(
      layer,
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "expo.out", overwrite: true },
    );
    gsap.set(layer, { zIndex: ++layerOrder.current });
  };

  const hide = () => {
    setActive(null);
    gsap.to(preview.current, { scale: 0, autoAlpha: 0, duration: 0.4, ease: "power3.in" });
  };

  return (
    <div ref={wrap} className="relative" onPointerMove={follow}>
      <ul className="px-5 md:px-10" onPointerLeave={hide}>
        {projects.map((project, index) => (
          <li
            key={project.slug}
            className={`hi-item overflow-hidden border-b border-black/20 transition-opacity duration-500 ${
              active !== null && active !== index ? "opacity-30" : "opacity-100"
            }`}
          >
            <button
              type="button"
              onPointerEnter={() => show(index)}
              onFocus={() => show(index)}
              onBlur={hide}
              onClick={() => openProject(project, preview.current, router.push)}
              className={`hi-row grid w-full grid-cols-[5rem_1fr_16rem_5rem] items-center gap-4 py-8 text-left transition-transform duration-500 ${
                active === index ? "translate-x-6" : ""
              }`}
            >
              <span className="font-hand text-sm">({project.number})</span>
              <span className="font-archivo-black text-[clamp(2.5rem,7vw,7.5rem)] uppercase leading-[0.9] text-black">
                {project.name}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-black/60">
                {project.type}
              </span>
              <span className="text-right font-mono text-[11px]">{project.year}</span>
            </button>
          </li>
        ))}
      </ul>

      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 aspect-[16/10] w-[min(34vw,520px)] overflow-hidden"
      >
        {projects.map((project, index) => (
          <div key={project.slug} data-index={index} className="absolute inset-0">
            <Image src={project.image} alt="" fill sizes="520px" className="object-cover object-top" />
          </div>
        ))}
        <span className="absolute bottom-3 right-3 z-[9999] rounded-full bg-[#2e78ff] px-3 py-1 font-mono text-[10px] uppercase text-white">
          Open ↗
        </span>
      </div>
    </div>
  );
};

/**
 * Phone: stacked strips. The first tap opens a strip and shows the whole screenshot;
 * "Open project" inside it opens the page.
 */
const PhoneStrips = () => {
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const firstRun = useRef(true);
  const router = useRouter();

  useGSAP(
    () => {
      const strips = gsap.utils.toArray<HTMLElement>(".ps-strip");
      const heightOf = (index: number) => (index === active ? "auto" : STRIP_COLLAPSED);
      if (firstRun.current) {
        firstRun.current = false;
        gsap.set(strips, { height: heightOf });
        return;
      }
      const target = strips[active];
      gsap.to(strips, {
        height: heightOf,
        duration: 0.65,
        ease: "power3.inOut",
        overwrite: true,
        onComplete: () => {
          ScrollTrigger.refresh();
          // the strip above may have closed and pulled this one off screen
          const top = target.getBoundingClientRect().top;
          if (top < 0 || top > window.innerHeight * 0.6) {
            const smoother = ScrollSmoother.get();
            if (smoother) smoother.scrollTo(target, true, "top 72px");
            else target.scrollIntoView({ behavior: "smooth" });
          }
        },
      });
      gsap.fromTo(
        target.querySelectorAll(".ps-in"),
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.5, delay: 0.25, ease: "power3.out" },
      );
    },
    { scope: list, dependencies: [active] },
  );

  return (
    <ul ref={list} className="flex flex-col gap-2 px-4">
      {projects.map((project, index) => {
        const isActive = index === active;
        return (
          <li
            key={project.slug}
            className={`ps-strip relative overflow-hidden rounded-2xl bg-black text-[#f2eee4] ${
              isActive ? "h-auto" : "h-[84px]"
            }`}
          >
            <button
              type="button"
              aria-expanded={isActive}
              onClick={() => setActive(index)}
              className="relative flex h-[84px] w-full touch-manipulation items-center justify-between gap-3 px-4 text-left"
            >
              <Image src={project.image} alt="" fill sizes="100vw" className="object-cover object-[center_18%]" />
              <span
                className={`absolute inset-0 transition-colors duration-500 ${isActive ? "bg-black" : "bg-black/55"}`}
              />
              <span className="relative font-hand text-xs">({project.number})</span>
              <span className="relative min-w-0 flex-1 truncate font-archivo-black text-[clamp(1.1rem,6.4vw,1.5rem)] uppercase leading-none">
                {project.name}
              </span>
              <span
                aria-hidden="true"
                className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#f2eee4]/40 text-lg transition-transform duration-500 ${
                  isActive ? "rotate-45" : ""
                }`}
              >
                +
              </span>
            </button>

            <div className="px-2 pb-4">
              <div className="ps-in relative aspect-[16/10] overflow-hidden rounded-xl">
                <Image
                  src={project.image}
                  alt={`${project.name} screenshot`}
                  fill
                  sizes="100vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="px-2">
                <p className="ps-in mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#f2eee4]/60">
                  {project.type} — {project.year}
                </p>
                <ul className="ps-in mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] uppercase">
                  {project.stack.slice(0, 5).map((tech) => (
                    <li key={tech} className="rounded-full border border-[#f2eee4]/30 px-2.5 py-1">
                      {tech}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  tabIndex={isActive ? 0 : -1}
                  onClick={(event) => openProject(project, event.currentTarget, router.push)}
                  className="ps-in mt-5 flex w-full touch-manipulation items-center justify-between rounded-full bg-[#2e78ff] px-5 py-3.5 font-mono text-xs uppercase tracking-[0.12em] text-white active:scale-[0.98]"
                >
                  Open project <span aria-hidden="true">↗</span>
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

const Products = () => {
  const container = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const titleSplit = SplitText.create("#work-title", { type: "chars, words", mask: "chars" });
      gsap.from(titleSplit.chars, {
        scrollTrigger: { trigger: "#work", start: "top 75%" },
        yPercent: 120,
        stagger: 0.025,
        duration: 0.8,
        ease: "power4.out",
      });
      gsap.from("#work-label", {
        scrollTrigger: { trigger: "#work", start: "top 75%" },
        opacity: 0,
        y: 20,
        duration: 0.7,
        ease: "power3.out",
      });

      // Back from a project page: land on this section, then lift the curtain.
      if (sessionStorage.getItem(RETURN_TO_WORK)) {
        sessionStorage.removeItem(RETURN_TO_WORK);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            ScrollTrigger.refresh();
            const smoother = ScrollSmoother.get();
            if (smoother) smoother.scrollTo("#work", false, "top top");
            else document.getElementById("work")?.scrollIntoView();
            finishTransition({ resetScroll: false });
          }),
        );
      }
    },
    { scope: container },
  );

  return (
    <section ref={container} id="work" className="relative w-full overflow-hidden bg-[#d5cfbe] py-24 md:py-36">
      <div className="mb-16 flex flex-col justify-between gap-8 px-5 md:mb-24 md:flex-row md:items-end md:px-10">
        <div>
          <p id="work-label" className="mb-5 font-hand text-sm uppercase tracking-[0.25em] text-[#2e78ff]">
            02 / Selected work
          </p>
          <h2
            id="work-title"
            className="font-archivo-black text-[clamp(3rem,14vw,4rem)] uppercase leading-[0.85] text-black md:text-[clamp(6rem,8vw,14rem)]"
          >
            Projects
          </h2>
        </div>
        <div>
          <p className="max-w-xs font-cursive text-base text-black/70 md:text-lg">
            A selection of things I&apos;ve designed, engineered and brought to life.
          </p>
          <p className="mt-4 max-w-xs font-cursive text-base font-bold text-black/70 md:text-lg">
            I build digital memorable experience not just a website
          </p>
        </div>
      </div>

      <div className="hidden md:block">
        <HoverIndex />
      </div>
      <div className="md:hidden">
        <PhoneStrips />
      </div>
    </section>
  );
};

export default Products;
