import type { CategoryKey, Place } from "@/data/places";

/** Raio máximo do mapa turístico, em metros. */
export const RADIUS_METERS = 1500;

const EARTH_RADIUS_METERS = 6_371_000;

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface NearbyPlace {
  place: Place;
  latitude: number;
  longitude: number;
  distanceMeters: number;
}

export function isValidCoord(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

function readNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value.trim().replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value) return null;
  if (typeof value === "string") {
    try {
      return asRecord(JSON.parse(value));
    } catch {
      return null;
    }
  }
  if (typeof value === "object") return value as Record<string, unknown>;
  return null;
}

/** Lê latitude e longitude do cadastro, sem alterar o registro original. */
export function getCoordinates(place: Place): GeoPoint | null {
  const record = place as Place & Record<string, unknown>;
  const map = asRecord(place.map);
  const latitude = readNumber(record.latitude ?? record.lat ?? map?.latitude ?? map?.lat);
  const longitude = readNumber(record.longitude ?? record.lng ?? map?.longitude ?? map?.lng);

  if (latitude === null || longitude === null || !isValidCoord(latitude, longitude)) {
    return null;
  }

  return { latitude, longitude };
}

/** Distância em linha reta, em metros, pela fórmula de Haversine. */
export function haversineMeters(from: GeoPoint, to: GeoPoint): number {
  const lat1 = (from.latitude * Math.PI) / 180;
  const lat2 = (to.latitude * Math.PI) / 180;
  const dLat = ((to.latitude - from.latitude) * Math.PI) / 180;
  const dLng = ((to.longitude - from.longitude) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return "—";
  if (meters < 1000) return `${Math.round(meters)} m`;

  return `${(meters / 1000).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} km`;
}

export function nearbyPlaces(
  places: Place[],
  origin: GeoPoint | null,
  categories: CategoryKey[],
  query: string,
  radiusMeters = RADIUS_METERS,
): NearbyPlace[] {
  if (!origin || !isValidCoord(origin.latitude, origin.longitude)) return [];

  const term = query.trim().toLowerCase();

  return places
    .flatMap((place) => {
      if (!categories.includes(place.category)) return [];
      if (term && !place.name.toLowerCase().includes(term)) return [];

      const coordinates = getCoordinates(place);
      if (!coordinates) return [];

      const distanceMeters = haversineMeters(origin, coordinates);
      if (distanceMeters > radiusMeters) return [];

      return [{ place, ...coordinates, distanceMeters }];
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

export function googleMapsUrl(point: GeoPoint): string {
  return `https://www.google.com/maps/search/?api=1&query=${point.latitude},${point.longitude}`;
}
