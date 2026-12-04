
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { usePlaces } from "@/lib/places-context";
import { useAuth } from "@/lib/auth-context";
import type { CategoryKey, Place } from "@/data/places";
import { getCoordinates, isValidCoord } from "@/lib/geo";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { API_BASE_URL } from "@/lib/api";

const API_URL = `${API_BASE_URL}/api/locais`;
const USERS_API_URL = `${API_BASE_URL}/api/usuarios`;

const categories: { value: CategoryKey | "todas"; label: string }[] = [
  { value: "todas", label: "Todas as categorias" },
  { value: "praia", label: "Praias" },
  { value: "trilha", label: "Trilhas" },
  { value: "gastronomia", label: "Restaurantes" },
  { value: "ponto", label: "Pontos turísticos" },
  { value: "hospedagem", label: "Hospedagens" },
];

type FormData = {
  name: string;
  category: CategoryKey;
  type: string;
  location: string;
  description: string;
  image: string;
  tags: string;
  latitude: string;
  longitude: string;
  verified: boolean;
  difficulty: string;
};

const emptyForm: FormData = {
  name: "",
  category: "praia",
  type: "",
  location: "",
  description: "",
  image: "",
  tags: "",
  latitude: "",
  longitude: "",
  verified: false,
  difficulty: "",
};

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function LocaisAdminPage() {
  const { token, loading: authLoading } = useAuth();

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    let active = true;

    setCheckingAdmin(true);
    setIsAdmin(null);

    if (!token) {
      setIsAdmin(false);
      setCheckingAdmin(false);

      return () => {
        active = false;
      };
    }

    async function verificarAdmin() {
      try {
        const response = await fetch(`${USERS_API_URL}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Não foi possível verificar a autorização.");
        }

        const dados = await response.json();

        if (active) {
          setIsAdmin(dados.usuario?.is_admin === true);
        }
      } catch {
        if (active) {
          setIsAdmin(false);
        }
      } finally {
        if (active) {
          setCheckingAdmin(false);
        }
      }
    }

    void verificarAdmin();

    return () => {
      active = false;
    };
  }, [token, authLoading]);

  const { places, loading, error, refreshPlaces } = usePlaces();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryKey | "todas">("todas");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState<Place | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  const filteredPlaces = useMemo(() => {
    const term = search.trim().toLowerCase();

    return places.filter((place) => {
      const matchesSearch =
        place.name.toLowerCase().includes(term) ||
        place.location.toLowerCase().includes(term);

      const matchesCategory =
        category === "todas" || place.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [places, search, category]);

  function openCreateDialog() {
    setEditingPlace(null);
    setForm(emptyForm);
    setFormError("");
    setMessage("");
    setDialogOpen(true);
  }

  function openEditDialog(place: Place) {
    setEditingPlace(place);

    setForm({
      name: place.name,
      category: place.category,
      type: place.type || "",
      location: place.location || "",
      description: place.description || "",
      image: place.image || "",
      tags: (place.tags || []).join(", "),
      latitude: getCoordinates(place)?.latitude.toString() ?? "",
      longitude: getCoordinates(place)?.longitude.toString() ?? "",
      verified: place.verified,
      difficulty: place.difficulty || "",
    });

    setFormError("");
    setMessage("");
    setDialogOpen(true);
  }

  function updateField<K extends keyof FormData>(
    field: K,
    value: FormData[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFormError("");
    setMessage("");

    if (!token) {
      setFormError("Sua sessão expirou. Faça login novamente.");
      return;
    }

    if (!form.name.trim()) {
      setFormError("Informe o nome do local.");
      return;
    }

    const latText = form.latitude.trim().replace(",", ".");
    const lngText = form.longitude.trim().replace(",", ".");

    if (latText === "" || lngText === "") {
      setFormError("Informe a latitude e a longitude do local.");
      return;
    }

    const latitude = Number(latText);
    const longitude = Number(lngText);

    if (!isValidCoord(latitude, longitude)) {
      setFormError(
        "Latitude deve estar entre -90 e 90 e longitude entre -180 e 180."
      );
      return;
    }

    const id = editingPlace?.id || slugify(form.name);

    if (!editingPlace && !id) {
      setFormError("Não foi possível gerar o identificador do local.");
      return;
    }

    const body = {
      id,
      name: form.name.trim(),
      category: form.category,
      type: form.type.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      map: {
        x: editingPlace?.map?.x ?? 50,
        y: editingPlace?.map?.y ?? 50,
        latitude,
        longitude,
      },
      verified: form.verified,
      difficulty: form.difficulty.trim() || null,
    };

    try {
      setSaving(true);

      const response = await fetch(
        editingPlace
          ? `${API_URL}/${encodeURIComponent(editingPlace.id)}`
          : API_URL,
        {
          method: editingPlace ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.erro || "Não foi possível salvar o local.");
      }

      await refreshPlaces();

      setDialogOpen(false);
      setMessage(
        editingPlace
          ? "Local atualizado com sucesso."
          : "Local cadastrado com sucesso."
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Erro ao salvar o local."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(place: Place) {
    if (!token) {
      setMessage("Sua sessão expirou. Faça login novamente.");
      return;
    }

    const confirmed = window.confirm(
      `Tem certeza de que deseja excluir "${place.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(place.id);
      setMessage("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(place.id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.erro || "Não foi possível excluir o local.");
      }

      await refreshPlaces();
      setMessage("Local excluído com sucesso.");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Erro ao excluir o local."
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (authLoading || checkingAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">
          Verificando acesso administrativo...
        </p>
      </main>
    );
  }

  if (!token) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4">
        <h1 className="text-2xl font-bold">Acesso restrito</h1>

        <p className="text-muted-foreground">
          Faça login para acessar esta página.
        </p>

        <Link
          to="/login"
          className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground"
        >
          Fazer login
        </Link>
      </main>
    );
  }

  if (isAdmin !== true) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4">
        <h1 className="text-2xl font-bold">Acesso não autorizado</h1>

        <p className="text-muted-foreground">
          Sua conta não possui permissão para acessar o painel administrativo.
        </p>

        <Link
          to="/"
          className="rounded-lg border px-5 py-3 font-semibold hover:bg-muted"
        >
          Voltar ao início
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Go Caraguá
            </p>

            <h1 className="text-3xl font-bold tracking-tight">
              Gerenciamento de locais
            </h1>

            <p className="text-muted-foreground">
              Consulte, cadastre, edite e exclua locais do banco de dados.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateDialog}
            className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            + Cadastrar local
          </button>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">Total de locais</p>
            <p className="mt-2 text-3xl font-bold">{places.length}</p>
          </div>

          <div className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">Categorias</p>
            <p className="mt-2 text-3xl font-bold">5</p>
          </div>

          <div className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">Resultados exibidos</p>
            <p className="mt-2 text-3xl font-bold">{filteredPlaces.length}</p>
          </div>
        </section>

        {message && (
          <div className="rounded-lg border bg-card p-4 text-sm">
            {message}
          </div>
        )}

        <section className="space-y-4 rounded-xl border bg-card p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pesquisar por nome ou endereço..."
              className="min-h-11 flex-1 rounded-lg border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-primary"
            />

            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as CategoryKey | "todas")
              }
              className="min-h-11 rounded-lg border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void refreshPlaces()}
              className="min-h-11 rounded-lg border px-4 text-sm font-medium transition hover:bg-muted"
            >
              Atualizar
            </button>
          </div>

          {loading ? (
            <p className="py-10 text-center text-muted-foreground">
              Carregando locais...
            </p>
          ) : error ? (
            <div className="space-y-3 py-8 text-center">
              <p className="text-sm text-destructive">{error}</p>

              <button
                type="button"
                onClick={() => void refreshPlaces()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Tentar novamente
              </button>
            </div>
          ) : filteredPlaces.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground">
              Nenhum local encontrado.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="px-3 py-3 font-medium">Local</th>
                    <th className="px-3 py-3 font-medium">Categoria</th>
                    <th className="px-3 py-3 font-medium">Endereço</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium">Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPlaces.map((place) => (
                    <tr key={place.id} className="border-b last:border-0">
                      <td className="px-3 py-4">
                        <div className="font-medium">{place.name}</div>

                        <div className="mt-1 text-xs text-muted-foreground">
                          {place.id}
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        {categories.find(
                          (item) => item.value === place.category
                        )?.label ?? place.category}
                      </td>

                      <td className="px-3 py-4 text-muted-foreground">
                        {place.location || "Não informado"}
                      </td>

                      <td className="px-3 py-4">
                        {place.verified ? "Verificado" : "Não verificado"}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditDialog(place)}
                            className="rounded-lg border px-3 py-2 text-xs font-medium hover:bg-muted"
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            disabled={deletingId === place.id}
                            onClick={() => void handleDelete(place)}
                            className="rounded-lg border border-destructive/40 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50"
                          >
                            {deletingId === place.id
                              ? "Excluindo..."
                              : "Excluir"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPlace ? "Editar local" : "Cadastrar novo local"}
            </DialogTitle>

            <DialogDescription>
              Preencha as informações que serão armazenadas no PostgreSQL.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                Nome *
                <input
                  required
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
                />
              </label>

              <label className="space-y-1 text-sm font-medium">
                Categoria *
                <select
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value as CategoryKey)
                  }
                  className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
                >
                  {categories
                    .filter((item) => item.value !== "todas")
                    .map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                </select>
              </label>

              <label className="space-y-1 text-sm font-medium">
                Tipo
                <input
                  value={form.type}
                  onChange={(event) => updateField("type", event.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
                />
              </label>

              <label className="space-y-1 text-sm font-medium">
                Endereço
                <input
                  value={form.location}
                  onChange={(event) =>
                    updateField("location", event.target.value)
                  }
                  className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
                />
              </label>
            </div>

            <label className="block space-y-1 text-sm font-medium">
              Descrição
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>

            <label className="block space-y-1 text-sm font-medium">
              URL da imagem
              <input
                type="text"
                value={form.image}
                onChange={(event) => updateField("image", event.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />
            </label>

            <label className="block space-y-1 text-sm font-medium">
              Tags
              <input
                value={form.tags}
                onChange={(event) => updateField("tags", event.target.value)}
                placeholder="Ex.: Família, Natureza, Mar"
                className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
              />

              <span className="text-xs font-normal text-muted-foreground">
                Separe cada característica com uma vírgula.
              </span>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">
                Latitude *
                <input
                  required
                  inputMode="decimal"
                  value={form.latitude}
                  onChange={(event) =>
                    updateField("latitude", event.target.value)
                  }
                  placeholder="Ex.: -23.6256"
                  className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
                />
              </label>

              <label className="space-y-1 text-sm font-medium">
                Longitude *
                <input
                  required
                  inputMode="decimal"
                  value={form.longitude}
                  onChange={(event) =>
                    updateField("longitude", event.target.value)
                  }
                  placeholder="Ex.: -45.4132"
                  className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
                />
              </label>

              <label className="space-y-1 text-sm font-medium">
                Dificuldade
                <input
                  value={form.difficulty}
                  onChange={(event) =>
                    updateField("difficulty", event.target.value)
                  }
                  placeholder="Ex.: Fácil, Moderada ou Difícil"
                  className="w-full rounded-lg border bg-background px-3 py-2 font-normal"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.verified}
                onChange={(event) =>
                  updateField("verified", event.target.checked)
                }
              />
              Local verificado
            </label>

            {formError && (
              <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {saving
                  ? "Salvando..."
                  : editingPlace
                    ? "Salvar alterações"
                    : "Cadastrar local"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

export const Route = createFileRoute("/admin/locais")({
  component: LocaisAdminPage,
});
