import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { hasErrorCode } from "@/core/errors/app-error";
import { toRepositoryDto } from "../application/dtos/repository-dtos";
import { getRepositories } from "./repositories";

/** Shared by the page and its metadata within the same request. */
export const loadRepository = cache(async (id: string) => {
  await connection();
  const repository = await getRepositories()
    .get(id)
    .catch((error) => {
      if (hasErrorCode(error, "not_found")) return null;
      throw error;
    });
  if (!repository) notFound();
  return toRepositoryDto(repository);
});
