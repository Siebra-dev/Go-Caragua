import { useCallback, useEffect, useRef, useState } from "react";
import { haversineMeters, isValidCoord, type GeoPoint } from "@/lib/geo";

const MIN_MOVE_METERS = 30;
const MIN_INTERVAL_MS = 8000;

export type VisitorLocationStatus =
  | "idle"
  | "requesting"
  | "watching"
  | "denied"
  | "unsupported"
  | "unavailable"
  | "manual";

function readPoint(position: GeolocationPosition): GeoPoint {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}

export function useVisitorLocation() {
  const [reference, setReference] = useState<GeoPoint | null>(null);
  const [status, setStatus] = useState<VisitorLocationStatus>("idle");
  const [detail, setDetail] = useState<string | null>(null);
  const [gpsFix, setGpsFix] = useState(0);
  const modeRef = useRef<"gps" | "manual">("gps");
  const lastApplied = useRef<{ point: GeoPoint; at: number } | null>(null);
  const watchId = useRef<number | null>(null);

  const stopWatch = useCallback(() => {
    if (watchId.current != null && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
  }, []);

  const acceptGps = useCallback((point: GeoPoint, force = false) => {
    if (modeRef.current !== "gps") return;

    if (!isValidCoord(point.latitude, point.longitude)) {
      setStatus("unavailable");
      setDetail("A localização recebida é inválida. Escolha um ponto no mapa.");
      return;
    }

    const previous = lastApplied.current;
    const now = Date.now();
    if (
      !force &&
      previous &&
      now - previous.at < MIN_INTERVAL_MS &&
      haversineMeters(previous.point, point) < MIN_MOVE_METERS
    ) {
      return;
    }

    lastApplied.current = { point, at: now };
    setReference(point);
    setStatus("watching");
    setDetail(null);
    if (force) setGpsFix((value) => value + 1);
  }, []);

  const startWatch = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    stopWatch();
    watchId.current = navigator.geolocation.watchPosition(
      (position) => acceptGps(readPoint(position)),
      () => {
        /* Mantém a última posição válida se uma leitura seguinte falhar. */
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
  }, [acceptGps, stopWatch]);

  const requestLocation = useCallback(() => {
    modeRef.current = "gps";

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setStatus("unsupported");
      setDetail(
        "Este navegador não oferece geolocalização. Toque no mapa para escolher um ponto de referência.",
      );
      return;
    }

    setStatus("requesting");
    setDetail("Aguardando autorização para usar sua localização.");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        acceptGps(readPoint(position), true);
        startWatch();
      },
      (error) => {
        stopWatch();
        if (error.code === error.PERMISSION_DENIED) {
          setStatus("denied");
          setDetail(
            "Sem acesso à localização, toque no mapa para marcar onde você está. O raio de 1,5 km usa esse ponto.",
          );
          return;
        }
        setStatus("unavailable");
        setDetail(
          "Não foi possível obter sua localização. Toque no mapa para escolher um ponto de referência.",
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 },
    );
  }, [acceptGps, startWatch, stopWatch]);

  useEffect(() => {
    return () => stopWatch();
  }, [stopWatch]);

  const chooseManual = useCallback((point: GeoPoint) => {
    if (!isValidCoord(point.latitude, point.longitude)) return;
    modeRef.current = "manual";
    setReference(point);
    setStatus("manual");
    setDetail("Usando o ponto escolhido no mapa. Você pode tocar de novo para mudá-lo.");
  }, []);

  const pickEnabled =
    status === "denied" ||
    status === "unsupported" ||
    status === "unavailable" ||
    status === "manual";

  return {
    reference,
    status,
    detail,
    gpsFix,
    pickEnabled,
    requestLocation,
    chooseManual,
  };
}
