import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { toProjectDto } from "../application/dtos/catalog-dtos";
import { getCatalog } from "./catalog";

/** Shared by the page and its metadata within the same request. */
export const loadProject = cache(async (slug: string) => {
  await connection();
  const project = await getCatalog().projects.findBySlug(slug);
  if (!project) notFound();
  return toProjectDto(project);
});
