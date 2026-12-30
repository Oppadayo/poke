import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { hasErrorCode } from "@/core/errors/app-error";
import { serialize } from "@/shared/utils/serialize";
import { getDocumentation } from "./documentation";

/** Shared by the page and its metadata within the same request. */
export const loadDocumentation = cache(async (id: string) => {
  await connection();
  const document = await getDocumentation()
    .get(id)
    .catch((error) => {
      if (hasErrorCode(error, "not_found")) return null;
      throw error;
    });
  if (!document) notFound();
  return serialize(document);
});
