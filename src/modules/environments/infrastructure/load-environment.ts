import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { hasErrorCode } from "@/core/errors/app-error";
import { serialize } from "@/shared/utils/serialize";
import { getEnvironments } from "./environments";

/** Shared by the page and its metadata within the same request. */
export const loadEnvironment = cache(async (id: string) => {
  await connection();
  const environment = await getEnvironments()
    .get(id)
    .catch((error) => {
      if (hasErrorCode(error, "not_found")) return null;
      throw error;
    });
  if (!environment) notFound();
  return serialize(environment);
});
