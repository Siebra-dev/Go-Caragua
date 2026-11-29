
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  categoryMeta,
  images,
  type CategoryKey,
  type Place,
} from "@/data/places";
import { usePlaces } from "@/lib/places-context";
import { IllustrativeMap } from "@/components/site/IllustrativeMap";
import { EmptyState, PageBanner, DemoBadge } from "@/components/site/PageBanner";
import { SearchField } from "@/components/site/CategoryPage";
import { FavButton } from "@/components/site/PlaceCard";

export const Route = createFileRoute("/mapa")({
  validateSearch: (s: Record<string, unknown>): { local?: string } =>
    typeof s["local"] === "string" ? { local: s["local"] } : {},
  head: () => ({
    meta: [
      { title: "Mapa de Caraguatatuba — Go Caraguá" },
      {
        name: "description",
        content:
          "Mapa ilustrativo com praias, restaurantes, hospedagens, pontos turísticos e trilhas.",
      },
      { property: "og:title", content: "Mapa de Caraguatatuba — Go Caraguá" },
      {
        property: "og:description",
        content: "Encontre locais e filtre por categoria.",
      },
    ],
  }),
  component: MapPage,
});

const filters: { key: CategoryKey; label: string }[] = [
  { key: "praia", label: "Praias" },
  { key: "gastronomia", label: "Restaurantes" },
  { key: "hospedagem", label: "Hospedagens" },
  { key: "ponto", label: "Pontos turísticos" },
  { key: "trilha", label: "Trilhas" },
];

function MapPage() {
  const { local } = Route.useSearch();

  const { places, loading, error, getPlace, refreshPlaces } = usePlaces();

  const [q, setQ] = useState("");
  const [active, setActive] = useState<CategoryKey[]>(
    filters.map((f) => f.key),
  );
  const [sel, setSel] = useState<Place | null>(null);

  useEffect(() => {
    if (!local || loading) return;

    setSel(getPlace(local) ?? null);
  }, [local, loading, getPlace]);

  const items = useMemo(
    () =>
      places.filter(
        (p) =>
          active.includes(p.category) &&
          p.name.toLowerCase().includes(q.toLowerCase().trim()),
      ),
    [places, q, active],
  );

  const toggle = (k: CategoryKey) =>
    setActive((a) =>
      a.includes(k) ? a.filter((x) => x !== k) : [...a, k],
    );

  return (
    <>
      <PageBanner
        title="Mapa de Caraguatatuba"
        subtitle="Localize praias, restaurantes, hospedagens, pontos turísticos e trilhas."
        image={images.hero}
      />

      <section className="container-page mt-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="lg:w-96">
            <SearchField
              value={q}
              onChange={setQ}
              placeholder="Buscar local..."
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((f) => {
              const on = active.includes(f.key);

              return (
                <button
                  key={f.key}
                  onClick={() => toggle(f.key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    on
                      ? "bg-card text-foreground shadow-soft"
                      : "bg-muted text-muted-foreground opacity-60"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${categoryMeta[f.key].color}`}
                  />
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border bg-card p-5">
            <p className="font-semibold">
              Não foi possível carregar os locais.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <button
              onClick={() => void refreshPlaces()}
              className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Tentar novamente
            </button>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="relative">
            {loading ? (
              <div className="flex aspect-[4/3] items-center justify-center rounded-3xl border bg-card text-sm text-muted-foreground lg:h-[640px]">
                Carregando mapa...
              </div>
            ) : (
              <IllustrativeMap
                items={items}
                selected={sel?.id ?? ""}
                onSelect={setSel}
                className="aspect-[4/3] lg:aspect-auto lg:h-[640px]"
              />
            )}

            {sel && (
              <div className="absolute bottom-4 left-4 right-4 z-30 flex gap-4 overflow-hidden rounded-2xl border bg-card p-3 shadow-lift sm:right-auto sm:w-[420px] animate-in fade-in slide-in-from-bottom-2">
                <img
                  src={sel.image}
                  alt={sel.name}
                  className="h-24 w-28 shrink-0 rounded-xl object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-teal">
                    {categoryMeta[sel.category].label}
                  </p>
                  <p className="truncate font-display font-semibold">
                    {sel.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {sel.location}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <DemoBadge verified={sel.verified} />
                    <FavButton id={sel.id} className="h-7 w-7" />
                  </div>
                </div>

                <button
                  aria-label="Fechar"
                  onClick={() => setSel(null)}
                  className="self-start text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <aside className="space-y-2 lg:h-[640px] lg:overflow-y-auto lg:pr-1">
            <p className="text-sm text-muted-foreground">
              {loading ? "Carregando locais..." : `${items.length} local(is)`}
            </p>

            {!loading && items.length === 0 && (
              <EmptyState
                onReset={() => {
                  setQ("");
                  setActive(filters.map((f) => f.key));
                }}
              />
            )}

            {items.map((p) => (
              <button
                key={p.id}
                onClick={() => setSel(p)}
                className={`flex w-full items-center gap-3 rounded-2xl border bg-card p-2.5 text-left transition hover:shadow-soft ${
                  sel?.id === p.id ? "ring-2 ring-primary" : ""
                }`}
              >
                <img
                  src={p.image}
                  alt=""
                  loading="lazy"
                  className="h-14 w-16 shrink-0 rounded-xl object-cover"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{p.name}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span
                      className={`h-2 w-2 rounded-full ${categoryMeta[p.category].color}`}
                    />
                    {categoryMeta[p.category].label}
                  </p>
                </div>
              </button>
            ))}
          </aside>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Prévia ilustrativa: este mapa não é geográfico e não substitui
          serviços de navegação. A integração com um serviço cartográfico
          está prevista para versões futuras.
        </p>
      </section>
    </>
  );
}
