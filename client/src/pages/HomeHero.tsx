import { ArrowRight, Landmark, Settings2 } from "lucide-react";
import { Link } from "wouter";

export function HomeHero({ isOperations }: { isOperations: boolean }) {
  return (
    <div className="grid gap-6 rounded-2xl bg-lucathi-deep p-8 text-white lg:grid-cols-[1.4fr_0.6fr]">
      <div>
        <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.18em] text-white/65">Lucathi Wealth OS</p>
        <h1 className="mt-4 max-w-xl font-display text-4xl leading-tight">
          Governança patrimonial com clareza para as próximas gerações.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-white/72">
          Famílias, documentos, patrimônio e estruturas organizados em um ambiente confidencial.
        </p>
        <Link
          href={isOperations ? "/familias" : "/setup"}
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white underline-offset-4 hover:underline"
        >
          {isOperations ? (
            <>Acessar projetos <ArrowRight className="size-4" /></>
          ) : (
            <>Abrir configurações <Settings2 className="size-4" /></>
          )}
        </Link>
      </div>
      <div className="hidden items-end justify-end lg:flex">
        <Landmark className="size-32 text-white/15" />
      </div>
    </div>
  );
}
