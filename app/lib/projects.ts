// Project data, shared by the home page's Projects section and each /work/[slug] page.
// Plain module (no "use client") so server pages can read it for metadata and params.

const projectList = [
  {
    number: "01",
    name: "Shop.Co",
    type: "E-commerce Platform",
    year: "2026",
    description:
      "An editorial e-commerce store laid out like a fashion lookbook, opening with a cinematic intro. Shoppers filter and sort the catalogue, keep a bag, sign in, and can ask an AI assistant to find products for them.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Redux", "Supabase", "Gsap", "Gemini"],
    image: "/shopco-2026.png",
    direction: "left",
    link: "https://shop-co-ten-sigma.vercel.app/",
  },
  {
    number: "02",
    name: "Velocity",
    type: "Automotive Brand Experience",
    year: "2026",
    description:
      "A cinematic site for a fictional hypercar, told as one night drive. The page light changes from dusk to dawn as you scroll, with the car rendered frame by frame from a 3D model.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Gsap", "Lenis", "Three.js"],
    image: "/velocity.png",
    direction: "right",
    link: "https://velocity-alpha.vercel.app/",
  },
  {
    number: "03",
    name: "Tourvisto",
    type: "Travel Discovery Platform",
    year: "2025",
    description:
      "A travel platform designed to turn exploration into an experience, combining intelligent recommendations with an immersive and visually-driven interface.",
    stack: ["React", "TypeScript", "Appwrite", "Gemini"],
    image: "/tourvisto.png",
    direction: "left",
    link: "https://tourvisto-two.vercel.app",
  },
  {
    number: "04",
    name: "Forge Gym",
    type: "Gym & Wellness Website",
    year: "2026",
    description:
      "A multi-page site for a family gym: training programs, a class timetable, coach profiles, and membership plans with a sign-up form. Pages slide into each other with custom transitions.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Gsap", "Lenis"],
    image: "/forge-2026.jpg",
    direction: "right",
    link: "https://forge-gym-orpin.vercel.app/",
  },
  {
    number: "05",
    name: "Flowers",
    type: "Online Flower Shop",
    year: "2026",
    description:
      "An ordering site for a neighborhood flower shop. Customers browse bouquets, place an order online, and pay cash when it arrives.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Gsap", "Zod"],
    image: "/zahra.png",
    direction: "left",
    link: "https://flower-shop-eight-theta.vercel.app/en",
  },
  {
    number: "06",
    name: "Ooze",
    type: "Restaurant Website",
    year: "2026",
    description:
      "A full site for a Cairo smash-burger spot. The burger still comes apart as you scroll, and now there's a filterable menu, a burger builder for extras and sizes, a bag, and opening hours that show which shops are open right now.",
    stack: ["Next.js", "TypeScript", "Gsap", "Lenis"],
    image: "/ooze-2026.jpg",
    direction: "right",
    link: "https://ooze-burgers.vercel.app/",
  },
  {
    number: "07",
    name: "Aurel",
    type: "Real Estate Advisory",
    year: "2026",
    description:
      "A website for a private real estate advisory in Cairo, Dubai and London. Clients browse villas and penthouses by city, open full property galleries, and read market insights, all with an editorial look and slow, cinematic motion.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Gsap", "Lenis"],
    image: "/aurel.jpg",
    direction: "left",
    link: "https://aurel-delta-rose.vercel.app/",
  },
];

export type Project = (typeof projectList)[number] & { slug: string };

const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const projects: Project[] = projectList.map((project) => ({
  ...project,
  slug: slugify(project.name),
}));

export const findProject = (slug: string) => projects.find((project) => project.slug === slug);

export const nextProject = (project: Project) =>
  projects[(projects.indexOf(project) + 1) % projects.length];
