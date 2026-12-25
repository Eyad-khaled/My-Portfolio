"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { notFound, useRouter } from "next/navigation";
import { useRef } from "react";
import { finishTransition, leaveTo, openProject, RETURN_TO_WORK } from "../../lib/pageTransition";
import { findProject, nextProject, type Project } from "../../lib/projects";

gsap.registerPlugin(ScrollTrigger);

export const ProjectPage = ({ slug }: { slug: string }) => {
  const project = findProject(slug);
  if (!project) notFound();
  return <ProjectView key={project.slug} project={project} />;
};

const ProjectView = ({ project }: { project: Project }) => {
  const next = nextProject(project);
  const root = useRef<HTMLElement>(null);
  const nextFrame = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useGSAP(
    () => {
      ScrollTrigger.refresh();
      finishTransition();

      gsap
        .timeline({ delay: 0.35, defaults: { ease: "power4.out" } })
        .from(".pp-char", { yPercent: 110, stagger: 0.03, duration: 1 })
        .from(".pp-meta", { autoAlpha: 0, y: 16, stagger: 0.06, duration: 0.7 }, "<0.3");

      gsap.from(".pp-reveal", {
        autoAlpha: 0,
        y: 40,
        stagger: 0.08,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: ".pp-body", start: "top 75%" },
      });

      gsap.fromTo(
        ".pp-shot",
        { clipPath: "inset(10% 10% 10% 10% round 24px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: { trigger: ".pp-shot", start: "top bottom", end: "top 20%", scrub: true },
        },
      );
    },
    { scope: root },
  );

  const backToWork = () => {
    sessionStorage.setItem(RETURN_TO_WORK, "1");
    leaveTo("/", router.push);
  };

  return (
    <main ref={root} className="bg-[#d5cfbe] text-black">
      {/* Phone: title, then the whole screenshot at its real shape.
          Desktop: the screenshot fills the screen with the title over it. */}
      <section className="relative overflow-hidden bg-black pb-10 text-[#f2eee4] md:h-svh md:pb-0">
        <div className="absolute inset-x-5 top-6 z-10 flex items-center justify-between md:inset-x-10">
          <button
            type="button"
            onClick={backToWork}
            className="pp-meta rounded-full border border-[#f2eee4]/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.15em] backdrop-blur transition-colors hover:bg-[#f2eee4] hover:text-black"
          >
            ← All projects
          </button>
          <span className="pp-meta font-hand text-sm">({project.number})</span>
        </div>

        <div className="relative z-10 px-5 pt-28 md:absolute md:inset-x-10 md:bottom-14 md:p-0">
          <p className="pp-meta mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#f2eee4]/75">
            {project.type} — {project.year}
          </p>
          {/* letters are grouped per word so a name never breaks mid-word */}
          <h1 className="overflow-hidden font-archivo-black text-[clamp(2.25rem,11vw,14rem)] uppercase md:text-[clamp(3.5rem,13vw,14rem)] leading-[0.95]">
            {project.name.split(" ").map((word, wordIndex, words) => (
              <span key={wordIndex} className="inline-block whitespace-nowrap">
                {[...word].map((char, index) => (
                  <span key={index} className="pp-char inline-block">
                    {char}
                  </span>
                ))}
                {wordIndex < words.length - 1 && "\u00a0"}
              </span>
            ))}
          </h1>
        </div>

        <div className="relative mx-4 mt-8 aspect-[16/10] overflow-hidden rounded-xl md:absolute md:inset-0 md:m-0 md:aspect-auto md:rounded-none">
          <Image
            src={project.image}
            alt={project.name}
            fill
            preload
            sizes="100vw"
            className="object-cover object-top"
          />
          <div className="absolute inset-0 hidden bg-gradient-to-t from-black/90 via-black/25 to-black/50 md:block" />
        </div>
      </section>

      <section className="pp-body grid gap-12 px-5 py-16 md:grid-cols-[1.6fr_1fr] md:px-10 md:py-36">
        <p className="pp-reveal font-cursive text-xl leading-snug sm:text-2xl md:text-4xl">{project.description}</p>
        <dl className="grid content-start gap-6 font-mono text-xs uppercase tracking-[0.12em]">
          <div className="pp-reveal border-t border-black/25 pt-3">
            <dt className="text-black/50">Type</dt>
            <dd className="mt-1">{project.type}</dd>
          </div>
          <div className="pp-reveal border-t border-black/25 pt-3">
            <dt className="text-black/50">Year</dt>
            <dd className="mt-1">{project.year}</dd>
          </div>
          <div className="pp-reveal border-t border-black/25 pt-3">
            <dt className="text-black/50">Built with</dt>
            <dd className="mt-2 flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <span key={item} className="rounded-full border border-black/30 px-3 py-1">
                  {item}
                </span>
              ))}
            </dd>
          </div>
          <a
            href={project.link}
            target="_blank"
            rel="noreferrer"
            className="pp-reveal mt-2 flex w-fit items-center gap-3 rounded-full bg-black px-6 py-4 font-archivo-black text-[#d5cfbe] transition-colors hover:bg-[#2e78ff] hover:text-white"
          >
            Visit live site ↗
          </a>
        </dl>
      </section>

      <section className="hidden px-5 md:block md:px-10">
        <div className="pp-shot relative aspect-[16/10] overflow-hidden">
          <Image src={project.image} alt="" fill sizes="100vw" className="object-cover object-top" />
        </div>
      </section>

      <section className="mt-24 bg-black px-5 py-16 text-[#f2eee4] md:mt-36 md:px-10 md:py-24">
        <button
          type="button"
          onClick={() => openProject(next, nextFrame.current, router.push)}
          className="group grid w-full min-w-0 items-end gap-8 text-left md:grid-cols-[1fr_1.2fr]"
        >
          <div className="min-w-0">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#f2eee4]/60">
              Next project ({next.number})
            </p>
            <p className="font-archivo-black text-[clamp(2rem,9vw,8rem)] uppercase md:text-[clamp(3rem,8vw,8rem)] leading-[0.9] [overflow-wrap:anywhere] transition-colors group-hover:text-[#2e78ff]">
              {next.name} <span className="whitespace-nowrap">→</span>
            </p>
          </div>
          <div ref={nextFrame} className="relative aspect-[16/9] overflow-hidden">
            <Image
              src={next.image}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 55vw"
              className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </button>
      </section>
    </main>
  );
};
