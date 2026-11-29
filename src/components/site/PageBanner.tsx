import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

export function PageBanner({ title, subtitle, image, children }: { title: string; subtitle?: string; image: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" width={1920} height={800} />
      <div className="absolute inset-0 bg-photo-overlay" />
      <div className="container-page relative py-16 text-on-photo md:py-24">
        <Link to="/" className="inline-flex items-center gap-1 rounded-full bg-on-photo/15 px-3 py-1 text-xs font-semibold backdrop-blur hover:bg-on-photo/25">
          <ChevronLeft className="h-3.5 w-3.5" /> Voltar ao início
        </Link>
        <h1 className="mt-4 text-4xl font-bold md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-xl text-base text-on-photo/85 md:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

export function DemoBadge({ verified, className = "" }: { verified?: boolean; className?: string }) {
  return verified ? (
    <span className={`inline-flex items-center rounded-full bg-cat-trilha/15 px-2 py-0.5 text-[11px] font-semibold text-cat-trilha ${className}`}>Local conhecido</span>
  ) : (
    <span className={`inline-flex items-center rounded-full bg-cat-evento/20 px-2 py-0.5 text-[11px] font-semibold text-foreground ${className}`}>Exemplo demonstrativo</span>
  );
}

export function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="col-span-full rounded-2xl border border-dashed bg-card p-12 text-center">
      <p className="font-display text-lg font-semibold">Nenhum resultado encontrado</p>
      <p className="mt-1 text-sm text-muted-foreground">Tente outro termo de busca ou remova os filtros.</p>
      <button onClick={onReset} className="mt-5 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
        Limpar filtros
      </button>
    </div>
  );
}
