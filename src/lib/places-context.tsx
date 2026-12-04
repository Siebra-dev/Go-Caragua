
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { CategoryKey, Place } from "@/data/places";
import { API_BASE_URL } from "@/lib/api";

const API_URL = `${API_BASE_URL}/api/locais`;

interface PlacesContextData {
  places: Place[];
  loading: boolean;
  error: string | null;
  getPlace: (id: string) => Place | undefined;
  getPlaces: (category?: CategoryKey) => Place[];
  refreshPlaces: (options?: { silent?: boolean }) => Promise<void>;
}

const PlacesContext = createContext<PlacesContextData | null>(null);

export function PlacesProvider({ children }: { children: ReactNode }) {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshPlaces = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setLoading(true);
      setError(null);
    }

    try {
      const response = await fetch(API_URL, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Não foi possível buscar os locais.");
      }

      const data: Place[] = await response.json();

      setPlaces(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error("Erro ao carregar locais:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Erro inesperado ao carregar os locais."
      );
    } finally {
      if (!options?.silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPlaces();
  }, [refreshPlaces]);

  const getPlace = useCallback(
    (id: string) => places.find((place) => place.id === id),
    [places]
  );

  const getPlaces = useCallback(
    (category?: CategoryKey) =>
      category
        ? places.filter((place) => place.category === category)
        : places,
    [places]
  );

  const value = useMemo(
    () => ({
      places,
      loading,
      error,
      getPlace,
      getPlaces,
      refreshPlaces,
    }),
    [places, loading, error, getPlace, getPlaces, refreshPlaces]
  );

  return (
    <PlacesContext.Provider value={value}>
      {children}
    </PlacesContext.Provider>
  );
}

export function usePlaces() {
  const context = useContext(PlacesContext);

  if (!context) {
    throw new Error("usePlaces precisa estar dentro de PlacesProvider.");
  }

  return context;
}
