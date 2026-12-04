
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { usePlaces } from "@/lib/places-context";
import { useAuth } from "@/lib/auth-context";
import { API_BASE_URL } from "@/lib/api";

interface FavCtx {
  ids: string[];
  isFav: (id: string) => boolean;
  toggle: (id: string) => Promise<void>;
}

const Ctx = createContext<FavCtx | null>(null);

const API_URL = `${API_BASE_URL}/api/favoritos`;
const GUEST_KEY = "go-caragua-favoritos-visitante";
const LEGACY_KEY = "go-caragua-favoritos";

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const { getPlace } = usePlaces();
  const { token, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;

    let ativo = true;

    async function carregarFavoritos() {
      if (!token) {
        try {
          const raw = localStorage.getItem(GUEST_KEY);

          if (ativo) {
            if (raw) {
              const savedIds = JSON.parse(raw);

              setIds(
                Array.isArray(savedIds)
                  ? savedIds.filter(
                      (id): id is string => typeof id === "string"
                    )
                  : []
              );
            } else {
              setIds([]);
            }

            // Remove a antiga lista compartilhada entre contas.
            localStorage.removeItem(LEGACY_KEY);
          }
        } catch (error) {
          console.error("Erro ao carregar favoritos de visitante:", error);
          if (ativo) setIds([]);
        }

        return;
      }

      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const dados = await response.json();

        if (!response.ok) {
          throw new Error(dados.erro || "Não foi possível carregar favoritos.");
        }

        if (ativo) {
          setIds(
            Array.isArray(dados.favoritos) ? dados.favoritos : []
          );
        }
      } catch (error) {
        console.error("Erro ao carregar favoritos da conta:", error);

        if (ativo) {
          setIds([]);
          toast.error("Não foi possível carregar seus favoritos.");
        }
      }
    }

    carregarFavoritos();

    return () => {
      ativo = false;
    };
  }, [token, authLoading]);

  const toggle = async (id: string) => {
    if (authLoading) return;

    const nome = getPlace(id)?.name ?? "Local";
    const jaFavorito = ids.includes(id);

    if (!token) {
      const novosIds = jaFavorito
        ? ids.filter((x) => x !== id)
        : [...ids, id];

      setIds(novosIds);
      localStorage.setItem(GUEST_KEY, JSON.stringify(novosIds));

      if (jaFavorito) {
        toast(`${nome} removido dos favoritos`);
      } else {
        toast.success(`${nome} adicionado aos favoritos`);
      }

      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(id)}`,
        {
          method: jaFavorito ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const dados = await response.json();

      if (!response.ok) {
        throw new Error(dados.erro || "Não foi possível atualizar favoritos.");
      }

      setIds((atuais) =>
        jaFavorito
          ? atuais.filter((x) => x !== id)
          : atuais.includes(id)
            ? atuais
            : [...atuais, id]
      );

      if (jaFavorito) {
        toast(`${nome} removido dos favoritos`);
      } else {
        toast.success(`${nome} adicionado aos favoritos`);
      }
    } catch (error) {
      console.error("Erro ao atualizar favorito:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Erro ao atualizar favoritos."
      );
    }
  };

  return (
    <Ctx.Provider
      value={{
        ids,
        isFav: (id) => ids.includes(id),
        toggle,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useFavorites() {
  const context = useContext(Ctx);

  if (!context) {
    throw new Error("useFavorites fora do provider");
  }

  return context;
}
