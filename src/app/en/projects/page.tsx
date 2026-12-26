import type { Metadata } from "next";
import ProjectsList from "@/app/components/projects/ProjectsList";
import { getProjects } from "@/utils/firebase";
import { localizedPaths, metaText, pageMetadata } from "@/utils/seo";

export const metadata: Metadata = pageMetadata({
  lang: "en",
  paths: localizedPaths("/en/projects", "/fr/projets"),
  title: metaText("en", "projectsTitle"),
  description: metaText("en", "projectsDescription"),
});

export default async function Projects() {
  const projects = await getProjects("en");
  return <ProjectsList projects={projects} />;
}
