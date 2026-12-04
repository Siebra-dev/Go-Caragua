import { createFileRoute } from "@tanstack/react-router";
import { MapPin, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { categoryMeta, images, type CategoryKey, type Place } from "@/data/places";
import { usePlaces } from "@/lib/places-context";
import {
  formatDistance,
  getCoordinates,
  googleMapsUrl,
  haversineMeters,
  nearbyPlaces,
  RADIUS_METERS,
} from "@/lib/geo";
import { useVisitorLocation } from "@/lib/use-visitor-location";
import { MapCanvas } from "@/components/site/MapCanvas";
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
          "Mapa turístico com os lugares cadastrados em até 1,5 km da sua localização em Caraguatatuba.",
      },
      { property: "og:title", content: "Mapa de Caraguatatuba — Go Caraguá" },
      {
        property: "og:description",
        content: "Veja praias, restaurantes, hospedagens e pontos turísticos perto de você.",
      },
    ],
  }),
  component: MapPage,
});

const filters: { key: CategoryKey; label: string }[] = [
  { key: "praia", label: "Praias" },
  { key: "gastronomia", label: "Restaurantes" },
  { key: "hospedagem", label: "Hotéis e pousadas" },
  { key: "ponto", label: "Pontos turísticos" },
  { key: "trilha", label: "Trilhas" },
];

function MapPage() {
  const { local } = Route.useSearch();
  const { places, loading, error, getPlace, refreshPlaces } = usePlaces();
  const { reference, status, detail, gpsFix, pickEnabled, requestLocation, chooseManual } =
    useVisitorLocation();

  const [q, setQ] = useState("");
  const [active, setActive] = useState<CategoryKey[]>(filters.map((filter) => filter.key));
  const [sel, setSel] = useState<Place | null>(null);
  const [adjusting, setAdjusting] = useState(false);
  const [camera, setCamera] = useState<{ point: { latitude: number; longitude: number }; token: number } | null>(
    null,
  );
  const [tileProblem, setTileProblem] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  useEffect(() => {
    void refreshPlaces({ silent: true });
  }, [refreshPlaces]);

  const referenceRef = useRef(reference);
  referenceRef.current = reference;

  useEffect(() => {
    const point = referenceRef.current;
    if (gpsFix === 0 || !point) return;
    setCamera({ point, token: gpsFix });
  }, [gpsFix]);

  useEffect(() => {
    if (status === "watching") setAdjusting(false);
  }, [status]);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  const nearby = useMemo(
    () => nearbyPlaces(places, reference, active, q),
    [places, reference, active, q],
  );

  const missingCoordinates = useMemo(
    () => places.filter((place) => !getCoordinates(place)).length,
    [places],
  );

  const openedLink = useRef<string | null>(null);

  useEffect(() => {
    if (!local || loading || openedLink.current === local) return;
    const match = nearby.find((item) => item.place.id === local);
    if (!match) return;
    openedLink.current = local;
    setSel(match.place);
  }, [local, loading, nearby]);

  useEffect(() => {
    if (sel && reference && !nearby.some((item) => item.place.id === sel.id)) {
      setSel(null);
    }
  }, [nearby, reference, sel]);

  const selectedDistance = nearby.find((item) => item.place.id === sel?.id)?.distanceMeters;
  const canPick = adjusting || pickEnabled;
  const allOn = active.length === filters.length;
  const linked = local ? places.find((place) => place.id === local) : undefined;
  const linkedPoint = linked ? getCoordinates(linked) : null;
  const linkedDistance =
    linkedPoint && reference ? haversineMeters(reference, linkedPoint) : null;
  const linkedOutside = Boolean(
    linked && reference && (linkedDistance === null || linkedDistance > RADIUS_METERS),
  );

  const toggle = (key: CategoryKey) =>
    setActive((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );

  return (
    <>
      <PageBanner
        title="Mapa de Caraguatatuba"
        subtitle="Lugares cadastrados em até 1,5 km da sua localização."
        image={images.hero}
      />

      <section className="container-page mt-8 pb-16">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="lg:w-96">
            <SearchField value={q} onChange={setQ} placeholder="Buscar local..." />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActive(filters.map((filter) => filter.key))}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                allOn ? "bg-card text-foreground shadow-soft" : "bg-muted text-muted-foreground"
              }`}
            >
              Todos
            </button>
            {filters.map((filter) => {
              const on = active.includes(filter.key);
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => toggle(filter.key)}
                  aria-pressed={on}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    on
                      ? "bg-card text-foreground shadow-soft"
                      : "bg-muted text-muted-foreground opacity-60"
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${categoryMeta[filter.key].color}`} />
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              Sua posição
            </li>
            <li className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border-2 border-teal bg-teal/10" />
              Raio de 1,5 km
            </li>
            {filters.map((filter) => (
              <li key={filter.key} className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${categoryMeta[filter.key].color}`} />
                {filter.label}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => requestLocation()}
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Usar minha localização
            </button>
            <button
              type="button"
              onClick={() => setAdjusting(true)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                canPick ? "bg-secondary text-secondary-foreground" : "bg-card"
              }`}
            >
              Escolher no mapa
            </button>
          </div>
        </div>

        {detail && (
          <p className="mt-4 rounded-2xl border bg-card px-4 py-3 text-sm text-muted-foreground">
            {detail}
          </p>
        )}
        {!online && (
          <p className="mt-4 rounded-2xl border bg-card px-4 py-3 text-sm text-muted-foreground">
            Sem conexão com a internet. O mapa e a consulta dos locais cadastrados precisam de rede.
          </p>
        )}
        {tileProblem && online && (
          <p className="mt-4 rounded-2xl border bg-card px-4 py-3 text-sm text-muted-foreground">
            Não foi possível carregar o mapa base. Verifique a conexão e tente novamente.
          </p>
        )}
        {error && (
          <div className="mt-4 rounded-2xl border bg-card p-5">
            <p className="font-semibold">Não foi possível carregar os locais cadastrados.</p>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <button
              type="button"
              onClick={() => void refreshPlaces()}
              className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Tentar novamente
            </button>
          </div>
        )}
        {linkedOutside && linked && (
          <p className="mt-4 rounded-2xl border bg-card px-4 py-3 text-sm text-muted-foreground">
            {getCoordinates(linked)
              ? `${linked.name} está fora do raio de 1,5 km desta referência.`
              : `${linked.name} ainda não tem latitude e longitude cadastradas.`}
          </p>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="relative h-[70vh] min-h-[420px] overflow-hidden rounded-3xl border bg-card lg:h-[640px]">
            <MapCanvas
              places={nearby}
              reference={reference}
              selectedId={sel?.id}
              pickEnabled={canPick}
              focusPoint={camera?.point ?? null}
              focusToken={camera?.token ?? 0}
              onSelect={(placeId) => setSel(getPlace(placeId) ?? null)}
              onManualPick={(point) => {
                chooseManual(point);
                setCamera((current) => ({ point, token: (current?.token ?? 0) + 1 }));
              }}
              onTileProblem={() => setTileProblem(true)}
            />
            {canPick && (
              <p className="pointer-events-none absolute left-3 top-3 z-[500] rounded-full bg-card/95 px-3 py-1 text-[11px] font-semibold text-muted-foreground shadow-soft">
                Toque no mapa para definir a referência
              </p>
            )}
            {sel && (
              <div className="absolute bottom-4 left-4 right-4 z-[500] flex gap-4 overflow-hidden rounded-2xl border bg-card p-3 shadow-lift sm:right-auto sm:w-[420px]">
                {sel.image ? (
                  <img
                    src={sel.image}
                    alt={sel.name}
                    className="h-24 w-28 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div
                    className={`h-24 w-28 shrink-0 rounded-xl ${categoryMeta[sel.category].color}`}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-teal">
                    {categoryMeta[sel.category].label}
                  </p>
                  <p className="truncate font-display font-semibold">{sel.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {sel.location || "Endereço não informado"}
                  </p>
                  {sel.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {sel.description}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {selectedDistance != null && (
                      <span className="text-xs font-semibold">
                        {formatDistance(selectedDistance)}
                      </span>
                    )}
                    <DemoBadge verified={sel.verified} />
                    <FavButton id={sel.id} className="h-7 w-7" />
                    {getCoordinates(sel) && (
                      <a
                        href={googleMapsUrl(getCoordinates(sel)!)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Google Maps
                      </a>
                    )}
                  </div>
                </div>
                <button
                  type="button"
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
              {!reference
                ? "Defina sua localização para ver os lugares em até 1,5 km."
                : loading && places.length === 0
                  ? "Carregando locais..."
                  : `${nearby.length} local(is) em até 1,5 km`}
            </p>
            {reference && nearby.length === 0 && !loading && (
              <EmptyState
                onReset={() => {
                  setQ("");
                  setActive(filters.map((filter) => filter.key));
                }}
              />
            )}
            {reference && nearby.length === 0 && !loading && missingCoordinates > 0 && (
              <p className="rounded-2xl border border-dashed bg-card p-4 text-sm text-muted-foreground">
                {missingCoordinates} local(is) cadastrado(s) ainda não têm latitude e longitude, então
                não entram neste mapa.
              </p>
            )}
            {nearby.map((item) => (
              <button
                key={item.place.id}
                type="button"
                onClick={() => {
                  setSel(item.place);
                  setCamera((current) => ({
                    point: { latitude: item.latitude, longitude: item.longitude },
                    token: (current?.token ?? 0) + 1,
                  }));
                }}
                className={`flex w-full items-center gap-3 rounded-2xl border bg-card p-2.5 text-left transition hover:shadow-soft ${
                  sel?.id === item.place.id ? "ring-2 ring-primary" : ""
                }`}
              >
                {item.place.image ? (
                  <img
                    src={item.place.image}
                    alt=""
                    loading="lazy"
                    className="h-14 w-16 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div
                    className={`h-14 w-16 shrink-0 rounded-xl ${categoryMeta[item.place.category].color}`}
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{item.place.name}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span
                      className={`h-2 w-2 rounded-full ${categoryMeta[item.place.category].color}`}
                    />
                    {categoryMeta[item.place.category].label}
                    <span>· {formatDistance(item.distanceMeters)}</span>
                  </p>
                </div>
              </button>
            ))}
          </aside>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Mapa © colaboradores do OpenStreetMap. Os marcadores vêm dos locais cadastrados no Go
          Caraguá e só aparecem com coordenadas válidas, dentro de 1,5 km da referência.
        </p>
      </section>
    </>
  );
}
