
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { type CategoryKey, type Place } from "@/data/places";
import { usePlaces } from "@/lib/places-context";
import { EmptyState, PageBanner } from "./PageBanner";
import { PlaceCard } from "./PlaceCard";
import { PlaceDialog } from "./PlaceDialog";

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="flex w-full items-center gap-2 rounded-2xl border bg-card px-4 py-3 shadow-soft focus-within:ring-2 focus-within:ring-ring">
      <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

export function FilterChips({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {["Todos", ...options].map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
            value === o
              ? "border-primary bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:border-primary hover:text-primary"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function CategoryPage({
  category,
  title,
  subtitle,
  image,
  filters,
  note,
}: {
  category: CategoryKey;
  title: string;
  subtitle: string;
  image: string;
  filters: string[];
  note?: string;
}) {
  const [q, setQ] = useState("");
  const [f, setF] = useState("Todos");
  const [open, setOpen] = useState<Place | null>(null);

  const { getPlaces, loading, error, refreshPlaces } = usePlaces();

  const items = useMemo(
    () =>
      getPlaces(category).filter(
        (p) =>
          p.name.toLowerCase().includes(q.toLowerCase().trim()) &&
          (f === "Todos" || p.tags.includes(f)),
      ),
    [getPlaces, category, q, f],
  );

  return (
    <>
      <PageBanner title={title} subtitle={subtitle} image={image} />

      <div className="container-page relative -mt-7">
        <div className="max-w-2xl">
          <SearchField
            value={q}
            onChange={setQ}
            placeholder={`Buscar em ${title.toLowerCase()} pelo nome...`}
          />
        </div>
      </div>

      <section className="container-page mt-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <FilterChips options={filters} value={f} onChange={setF} />

          <p className="text-sm text-muted-foreground">
            {loading ? "Carregando locais..." : `${items.length} resultado(s)`}
          </p>
        </div>

        {note && (
          <p className="mt-4 rounded-xl bg-secondary px-4 py-3 text-sm text-secondary-foreground">
            {note}
          </p>
        )}

        {loading ? (
          <div className="mt-12 py-10 text-center text-sm text-muted-foreground">
            Carregando os locais do Go Caraguá...
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border bg-card p-6 text-center">
            <p className="font-semibold text-foreground">
              Não foi possível carregar os locais.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <button
              onClick={() => void refreshPlaces()}
              className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.length ? (
              items.map((p) => (
                <PlaceCard key={p.id} place={p} onOpen={setOpen} />
              ))
            ) : (
              <EmptyState
                onReset={() => {
                  setQ("");
                  setF("Todos");
                }}
              />
            )}
          </div>
        )}
      </section>

      <PlaceDialog place={open} onClose={() => setOpen(null)} />
    </>
  );
}
