import { useEffect, useState, type ComponentType } from "react";
import type { TouristMapProps } from "@/components/site/TouristMap";

export function MapCanvas(props: TouristMapProps) {
  const [MapView, setMapView] = useState<ComponentType<TouristMapProps> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    import("@/components/site/TouristMap")
      .then((mod) => {
        if (active) setMapView(() => mod.TouristMap);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, []);

  if (failed) {
    return (
      <div className="flex h-full items-center justify-center bg-card p-6 text-center text-sm text-muted-foreground">
        <div>
          <p className="font-semibold text-foreground">Não foi possível carregar o mapa.</p>
          <p className="mt-1">Atualize a página. Se o problema continuar, verifique sua conexão.</p>
        </div>
      </div>
    );
  }

  if (!MapView) {
    return (
      <div className="flex h-full items-center justify-center bg-card text-sm text-muted-foreground">
        Carregando mapa...
      </div>
    );
  }

  return <MapView {...props} />;
}
