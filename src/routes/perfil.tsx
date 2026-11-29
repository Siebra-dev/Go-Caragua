
import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Heart, Pencil, Settings2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { categoryMeta, type Place } from "@/data/places";
import { usePlaces } from "@/lib/places-context";
import { useFavorites } from "@/lib/favorites";
import { useAuth } from "@/lib/auth-context";
import { PlaceCard } from "@/components/site/PlaceCard";
import { PlaceDialog } from "@/components/site/PlaceDialog";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Meu perfil — Go Caraguá" },
      {
        name: "description",
        content:
          "Perfil demonstrativo com favoritos, histórico e categorias preferidas.",
      },
      { property: "og:title", content: "Meu perfil — Go Caraguá" },
      {
        property: "og:description",
        content: "Seus lugares favoritos em Caraguatatuba.",
      },
    ],
  }),
  component: Profile,
});

const history = [
  { id: "martim-de-sa", when: "há 3 dias" },
  { id: "morro-santo-antonio", when: "há 1 semana" },
  { id: "rest-caicara", when: "há 2 semanas" },
];

function Profile() {
  const { ids, toggle } = useFavorites();
  const { places, getPlace, loading, error, refreshPlaces } = usePlaces();
  const { usuario, logout, loading: authLoading } = useAuth();

  const [open, setOpen] = useState<Place | null>(null);
  const [manage, setManage] = useState(false);

  const favs = ids
    .map((id) => getPlace(id))
    .filter((place): place is Place => Boolean(place));

  const favCats = Array.from(new Set(favs.map((f) => f.category)));

  const explored = history
    .map((h) => ({ ...h, place: getPlace(h.id) }))
    .filter(
      (item): item is typeof item & { place: Place } => Boolean(item.place),
    );

  return (
    <div className="container-page py-10">
      <div className="overflow-hidden rounded-3xl border bg-card shadow-soft">
        <div className="h-28 bg-brand" />

        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <div className="-mt-10 grid h-20 w-20 shrink-0 place-items-center rounded-full border-4 border-card bg-secondary font-display text-2xl font-bold text-primary">
              {usuario?.nome?.trim().charAt(0).toUpperCase() || "V"}
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl font-bold">
                {authLoading
                  ? "Carregando perfil..."
                  : usuario?.nome || "Visitante"}
              </h1>

              <p className="text-sm text-muted-foreground">
                {usuario?.email || "Entre na sua conta para acessar seu perfil."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                toast(
                  "Edição de perfil disponível em versão futura (demonstração)",
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold text-primary hover:bg-secondary"
            >
              <Pencil className="h-4 w-4" />
              Editar perfil
            </button>

            <button
              onClick={() => setManage(!manage)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${manage
                  ? "bg-teal text-primary-foreground"
                  : "bg-primary text-primary-foreground"
                }`}
            >
              <Settings2 className="h-4 w-4" />
              {manage ? "Concluir" : "Gerenciar favoritos"}
            </button>

            {authLoading ? null : usuario ? (
              <button
                onClick={() => {
                  logout();
                  toast.success("Você saiu da sua conta.");
                }}
                className="rounded-xl border px-4 py-2 text-sm font-semibold text-destructive transition hover:bg-destructive/10"
              >
                Sair
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border px-4 py-2 text-sm font-semibold text-primary transition hover:bg-secondary"
                >
                  Entrar
                </Link>

                <Link
                  to="/cadastro"
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                >
                  Criar conta
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        <section>
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Heart className="h-5 w-5 text-destructive" />
            Locais favoritos ({loading ? "..." : favs.length})
          </h2>

          {loading ? (
            <p className="mt-5 text-sm text-muted-foreground">
              Carregando seus favoritos...
            </p>
          ) : error ? (
            <div className="mt-5 rounded-2xl border bg-card p-6">
              <p className="font-semibold">
                Não foi possível carregar seus favoritos.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{error}</p>
              <button
                onClick={() => void refreshPlaces()}
                className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Tentar novamente
              </button>
            </div>
          ) : favs.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed bg-card p-10 text-center">
              <p className="font-semibold">
                Você ainda não tem favoritos
              </p>
              <Link
                to="/praias"
                className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
              >
                Explorar praias
              </Link>
            </div>
          ) : manage ? (
            <ul className="mt-5 divide-y rounded-2xl border bg-card">
              {favs.map((p) => (
                <li key={p.id} className="flex items-center gap-3 p-3">
                  <img
                    src={p.image}
                    alt=""
                    className="h-12 w-14 rounded-lg object-cover"
                  />
                  <span className="flex-1 truncate font-semibold">
                    {p.name}
                  </span>
                  <button
                    onClick={() => toggle(p.id)}
                    className="rounded-lg px-3 py-1.5 text-sm font-semibold text-destructive hover:bg-destructive/10"
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              {favs.map((p) => (
                <PlaceCard key={p.id} place={p} onOpen={setOpen} />
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <h3 className="flex items-center gap-2 font-semibold">
              <Compass className="h-4 w-4 text-teal" />
              Lugares explorados
            </h3>

            <p className="text-xs text-muted-foreground">
              Histórico ilustrativo
            </p>

            {loading ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Carregando histórico...
              </p>
            ) : explored.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Nenhum local no histórico demonstrativo.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {explored.map((h) => (
                  <li key={h.id} className="flex items-center gap-3">
                    <img
                      src={h.place.image}
                      alt=""
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {h.place.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {h.when}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-soft">
            <h3 className="font-semibold">Categorias favoritas</h3>

            <div className="mt-4 flex flex-wrap gap-2">
              {(favCats.length ? favCats : (["praia", "trilha"] as const)).map(
                (c) => (
                  <Link
                    key={c}
                    to={categoryMeta[c].path}
                    className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-semibold text-secondary-foreground hover:bg-accent"
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${categoryMeta[c].color}`}
                    />
                    {categoryMeta[c].plural}
                  </Link>
                ),
              )}
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              Baseado nos seus favoritos ({places.length} locais cadastrados).
            </p>
          </div>
        </aside>
      </div>

      <PlaceDialog place={open} onClose={() => setOpen(null)} />
    </div>
  );
}
