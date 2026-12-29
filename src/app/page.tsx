import { Button } from "@/shared/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Poke</h1>
      <p className="text-muted-foreground">
        A base técnica está em execução. O catálogo de projetos ainda não foi
        implementado.
      </p>
      <Button asChild variant="outline">
        <a href="/api/health">Ver status do sistema</a>
      </Button>
    </main>
  );
}
