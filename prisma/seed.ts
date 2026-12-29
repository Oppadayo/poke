import "dotenv/config";
import { getPrismaClient } from "@/core/database/client";
import { createCatalog } from "@/modules/catalog/infrastructure/catalog";

/** Example data for development. Never runs on a catalog already in use. */
const examples = [
  {
    name: "Exemplo: Loja",
    status: "active",
    components: [
      { name: "Loja Web", type: "web", lifecycle: "production" },
      { name: "Loja API", type: "api", lifecycle: "production" },
      { name: "Loja Mobile", type: "mobile", lifecycle: "experimental" },
    ],
  },
  {
    name: "Exemplo: Biblioteca de UI",
    status: "paused",
    components: [
      { name: "Componentes", type: "library", lifecycle: "deprecated" },
    ],
  },
] as const;

async function main() {
  const prisma = getPrismaClient();
  const { projects, components } = createCatalog(prisma);
  try {
    if ((await projects.summarize()).projectCount > 0) {
      console.log("The catalog already has projects. Nothing was changed.");
      return;
    }
    for (const { components: items, ...project } of examples) {
      const { id } = await projects.create({
        ...project,
        description: "Dado de exemplo criado pelo seed.",
      });
      for (const item of items) {
        await components.create({ ...item, projectId: id, description: null });
      }
    }
    console.log(`Created ${examples.length} example projects.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
