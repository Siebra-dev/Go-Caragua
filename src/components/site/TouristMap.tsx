import { useEffect, useMemo, useRef } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import type { Marker as LeafletMarker } from "leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { categoryMeta, type CategoryKey } from "@/data/places";
import {
  formatDistance,
  googleMapsUrl,
  RADIUS_METERS,
  type GeoPoint,
  type NearbyPlace,
} from "@/lib/geo";

const CARAGUATATUBA: L.LatLngExpression = [-23.6256, -45.4132];

const CATEGORY_COLOR: Record<CategoryKey, string> = {
  praia: "#2f8fd0",
  gastronomia: "#e07a2f",
  hospedagem: "#7a45b0",
  ponto: "#d4533a",
  trilha: "#2f8f55",
};

export interface TouristMapProps {
  places: NearbyPlace[];
  reference: GeoPoint | null;
  selectedId?: string;
  pickEnabled: boolean;
  focusPoint: GeoPoint | null;
  focusToken: number;
  onSelect: (placeId: string) => void;
  onManualPick: (point: GeoPoint) => void;
  onTileProblem: () => void;
}

function pinIcon(color: string, active: boolean) {
  const size = active ? 22 : 16;
  return L.divIcon({
    className: "tourist-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:999px;background:${color};border:2px solid #fff;box-shadow:0 2px 8px rgba(20,40,70,.35)${active ? ";outline:3px solid rgba(255,255,255,.9)" : ""}"></span>`,
  });
}

const visitorIcon = L.divIcon({
  className: "visitor-pin",
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  html: `<span style="display:block;width:18px;height:18px;border-radius:999px;background:#16324f;border:3px solid #fff;box-shadow:0 0 0 8px rgba(22,50,79,.22)"></span>`,
});

function FlyTo({ point, token }: { point: GeoPoint | null; token: number }) {
  const map = useMap();
  const pointRef = useRef(point);
  pointRef.current = point;

  useEffect(() => {
    const current = pointRef.current;
    if (!current || token === 0) return;
    map.flyTo([current.latitude, current.longitude], Math.max(map.getZoom(), 14), {
      duration: 0.6,
    });
  }, [map, token]);

  return null;
}

function MapClick({
  enabled,
  onPick,
}: {
  enabled: boolean;
  onPick: (point: GeoPoint) => void;
}) {
  useMapEvents({
    click(event) {
      if (!enabled) return;
      onPick({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    },
  });
  return null;
}

function PlaceMarker({
  item,
  active,
  onSelect,
}: {
  item: NearbyPlace;
  active: boolean;
  onSelect: (placeId: string) => void;
}) {
  const markerRef = useRef<LeafletMarker>(null);
  const icon = useMemo(
    () => pinIcon(CATEGORY_COLOR[item.place.category], active),
    [item.place.category, active],
  );

  useEffect(() => {
    if (active) markerRef.current?.openPopup();
  }, [active]);

  const { place } = item;

  return (
    <Marker
      ref={markerRef}
      position={[item.latitude, item.longitude]}
      icon={icon}
      zIndexOffset={active ? 600 : 100}
      eventHandlers={{ click: () => onSelect(place.id) }}
    >
      <Popup>
        <article className="w-full text-foreground">
          {place.image ? (
            <img src={place.image} alt={place.name} className="h-32 w-full object-cover" />
          ) : (
            <div className={`h-16 w-full ${categoryMeta[place.category].color}`} />
          )}
          <div className="space-y-1.5 p-3">
            <p className="text-xs font-semibold text-teal">{categoryMeta[place.category].label}</p>
            <p className="font-display text-base font-semibold leading-tight">{place.name}</p>
            {place.description && (
              <p className="line-clamp-3 text-sm text-muted-foreground">{place.description}</p>
            )}
            {place.location && (
              <p className="text-xs text-muted-foreground">{place.location}</p>
            )}
            <p className="text-xs font-semibold">{formatDistance(item.distanceMeters)} de você</p>
            <a
              href={googleMapsUrl(item)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
            >
              Abrir no Google Maps
            </a>
          </div>
        </article>
      </Popup>
    </Marker>
  );
}

export function TouristMap({
  places,
  reference,
  selectedId,
  pickEnabled,
  focusPoint,
  focusToken,
  onSelect,
  onManualPick,
  onTileProblem,
}: TouristMapProps) {
  return (
    <MapContainer
      center={CARAGUATATUBA}
      zoom={13}
      scrollWheelZoom
      className={`h-full w-full ${pickEnabled ? "cursor-crosshair" : ""}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        eventHandlers={{ tileerror: () => onTileProblem() }}
      />
      <FlyTo point={focusPoint} token={focusToken} />
      <MapClick enabled={pickEnabled} onPick={onManualPick} />
      {reference && (
        <>
          <Circle
            center={[reference.latitude, reference.longitude]}
            radius={RADIUS_METERS}
            pathOptions={{ color: "#1f6f86", weight: 2, fillColor: "#1f6f86", fillOpacity: 0.08 }}
          />
          <Marker position={[reference.latitude, reference.longitude]} icon={visitorIcon} zIndexOffset={800}>
            <Popup>
              <p className="px-3 py-2 text-sm font-semibold">Sua posição de referência</p>
            </Popup>
          </Marker>
        </>
      )}
      {places.map((item) => (
        <PlaceMarker
          key={item.place.id}
          item={item}
          active={selectedId === item.place.id}
          onSelect={onSelect}
        />
      ))}
    </MapContainer>
  );
}
