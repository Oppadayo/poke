import { AppError } from "@/core/errors/app-error";
import { Prisma } from "@/generated/prisma/client";

/** Database constraints decide, so concurrent writes cannot bypass the rules. */
export function translatePrismaError(
  error: unknown,
  onForeignKey?: AppError,
): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new AppError("conflict", { slug: "duplicate" });
    }
    if (error.code === "P2025") throw new AppError("not_found");
    if (error.code === "P2003" && onForeignKey) throw onForeignKey;
  }
  throw error;
}
