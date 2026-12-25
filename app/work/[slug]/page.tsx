import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findProject, projects } from "../../lib/projects";
import { ProjectPage } from "./ProjectPage";

export const dynamicParams = false; // only the projects listed in the data exist

export const generateStaticParams = () => projects.map((project) => ({ slug: project.slug }));

export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = findProject(slug);
  if (!project) return {};
  return {
    title: `${project.name} — Eyad Elgendy`,
    description: project.description,
  };
}

export default async function WorkPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  if (!findProject(slug)) notFound();
  return <ProjectPage slug={slug} />;
}
