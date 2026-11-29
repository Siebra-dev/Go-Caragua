import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { images } from "@/data/places";

export const Route = createFileRoute("/gastronomia")({
  head: () => ({
    meta: [
      { title: "Gastronomia em Caraguatatuba — Go Caraguá" },
      { name: "description", content: "Restaurantes, frutos do mar, cafés e lanches em Caraguá." },
      { property: "og:title", content: "Gastronomia em Caraguatatuba — Go Caraguá" },
      { property: "og:description", content: "Descubra sabores caiçaras e onde comer na cidade." },
    ],
  }),
  component: () => (
    <CategoryPage
      category="gastronomia"
      title="Gastronomia"
      subtitle="Sabores caiçaras, frutos do mar fresquinhos e cafés para todas as horas."
      image={images.gastro1}
      filters={["Restaurantes", "Frutos do mar", "Cafés", "Lanches"]}
      note="Estabelecimentos fictícios, criados para demonstrar a interface. Nenhuma avaliação real é exibida."
    />
  ),
});
