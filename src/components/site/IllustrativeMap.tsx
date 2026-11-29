import { categoryMeta, type Place } from "@/data/places";

export function IllustrativeMap({ items, selected, onSelect, className = "" }: { items: Place[]; selected?: string; onSelect?: (p: Place) => void; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl border bg-sea ${className}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 0 H96 C90 8 86 10 80 12 C76 18 70 18 66 24 C62 30 58 34 54 40 C50 48 52 56 46 62 C40 70 30 74 22 82 C14 90 8 96 0 100 Z" className="fill-land" />
        <path d="M0 0 H60 C50 10 40 18 30 22 C20 26 12 40 0 46 Z" className="fill-cat-trilha/25" />
        <ellipse cx="88" cy="22" rx="4" ry="2.5" className="fill-land" />
        <path d="M30 30 C38 40 42 52 40 66" className="stroke-card" strokeWidth="0.8" fill="none" strokeDasharray="1.5 1" />
      </svg>
      <span className="absolute left-[12%] top-[14%] text-xs font-semibold uppercase tracking-widest text-cat-trilha">Serra do Mar</span>
      <span className="absolute bottom-[16%] right-[10%] text-xs font-semibold uppercase tracking-widest text-primary/50">Oceano Atlântico</span>
      <span className="absolute left-[30%] top-[52%] text-xs font-bold text-primary/70">Centro</span>
      {items.map((p) => {
        const active = selected === p.id;
        return (
          <button
            key={p.id}
            title={p.name}
            onClick={() => onSelect?.(p)}
            style={{ left: `${p.map.x}%`, top: `${p.map.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-full transition ${active ? "z-20 scale-125" : "z-10 hover:scale-110"}`}
          >
            <span className={`block h-6 w-6 rounded-full rounded-br-none rotate-45 border-2 border-card shadow-lift ${categoryMeta[p.category].color}`} />
          </button>
        );
      })}
      <span className="absolute left-3 top-3 rounded-full bg-card/90 px-3 py-1 text-[11px] font-semibold text-muted-foreground shadow-soft">
        Mapa ilustrativo · posições aproximadas, não geográficas
      </span>
    </div>
  );
}
