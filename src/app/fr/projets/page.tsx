import type { Metadata } from "next";
import ProjectsList from "@/app/components/projects/ProjectsList";
import { getProjects } from "@/utils/firebase";
import { localizedPaths, metaText, pageMetadata } from "@/utils/seo";

export const metadata: Metadata = pageMetadata({
  lang: "fr",
  paths: localizedPaths("/en/projects", "/fr/projets"),
  title: metaText("fr", "projectsTitle"),
  description: metaText("fr", "projectsDescription"),
});

export default async function Projects() {
  const projects = await getProjects("fr");
  return <ProjectsList projects={projects} />;
}
