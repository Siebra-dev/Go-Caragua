import { describe, expect, it } from "vitest";
import type { Place } from "@/data/places";
import { getCoordinates, haversineMeters, nearbyPlaces, RADIUS_METERS } from "@/lib/geo";

const visitor = { latitude: -23.62, longitude: -45.41 };

function place(partial: Partial<Place> & Pick<Place, "id" | "name">): Place {
  return {
    category: "gastronomia",
    type: "Restaurante",
    location: "Centro",
    description: "Descrição cadastrada",
    image: "/foto.jpg",
    tags: [],
    map: { x: 50, y: 50 },
    verified: true,
    ...partial,
  };
}

describe("haversineMeters", () => {
  it("retorna zero para o mesmo ponto", () => {
    expect(haversineMeters(visitor, visitor)).toBe(0);
  });

  it("mede cerca de 850 m e exclui um ponto a cerca de 1.800 m", () => {
    const near = { latitude: visitor.latitude + 850 / 111_320, longitude: visitor.longitude };
    const far = { latitude: visitor.latitude + 1800 / 111_320, longitude: visitor.longitude };

    const nearDistance = haversineMeters(visitor, near);
    const farDistance = haversineMeters(visitor, far);

    expect(nearDistance).toBeGreaterThan(800);
    expect(nearDistance).toBeLessThan(900);
    expect(farDistance).toBeGreaterThan(1700);
    expect(farDistance).toBeLessThan(1900);
    expect(nearDistance).toBeLessThanOrEqual(RADIUS_METERS);
    expect(farDistance).toBeGreaterThan(RADIUS_METERS);
  });
});

describe("nearbyPlaces", () => {
  const near = place({
    id: "perto",
    name: "Restaurante Perto",
    map: { x: 10, y: 10, latitude: visitor.latitude + 850 / 111_320, longitude: visitor.longitude },
  });
  const far = place({
    id: "longe",
    name: "Praia Longe",
    category: "praia",
    map: { x: 20, y: 20, latitude: visitor.latitude + 1800 / 111_320, longitude: visitor.longitude },
  });
  const noCoords = place({ id: "sem-coord", name: "Hotel sem mapa" });

  it("mantém só lugares da categoria escolhida dentro de 1,5 km", () => {
    const result = nearbyPlaces(
      [near, far, noCoords],
      visitor,
      ["gastronomia", "praia", "hospedagem", "ponto", "trilha"],
      "",
    );

    expect(result.map((item) => item.place.id)).toEqual(["perto"]);
    expect(result[0]?.distanceMeters).toBeLessThanOrEqual(RADIUS_METERS);
  });

  it("ignora coordenadas inválidas e ausentes", () => {
    const invalid = place({
      id: "invalido",
      name: "Ponto inválido",
      map: { x: 1, y: 1, latitude: 120, longitude: -45.41 },
    });

    expect(getCoordinates(noCoords)).toBeNull();
    expect(getCoordinates(invalid)).toBeNull();
    expect(nearbyPlaces([invalid, noCoords], visitor, ["gastronomia"], "")).toEqual([]);
  });

  it("cruza categoria e busca sem usar o limite visual do mapa", () => {
    const beach = place({
      id: "praia",
      name: "Praia do Centro",
      category: "praia",
      map: { x: 90, y: 90, latitude: visitor.latitude, longitude: visitor.longitude },
    });

    const all = nearbyPlaces([near, beach], visitor, ["praia"], "");
    const byName = nearbyPlaces([near, beach], visitor, ["praia", "gastronomia"], "restaurante");

    expect(all.map((item) => item.place.id)).toEqual(["praia"]);
    expect(byName.map((item) => item.place.id)).toEqual(["perto"]);
  });
});
