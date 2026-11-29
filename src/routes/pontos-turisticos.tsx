import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { images } from "@/data/places";

export const Route = createFileRoute("/pontos-turisticos")({
  head: () => ({
    meta: [
      { title: "Pontos Turísticos de Caraguatatuba — Go Caraguá" },
      { name: "description", content: "Morro Santo Antônio, Praça Cândido Motta, espaços culturais e outros atrativos." },
      { property: "og:title", content: "Pontos Turísticos de Caraguatatuba — Go Caraguá" },
      { property: "og:description", content: "Mirantes, praças e cultura em Caraguá." },
    ],
  }),
  component: () => (
    <CategoryPage
      category="ponto"
      title="Pontos Turísticos"
      subtitle="Mirantes, praças históricas e espaços culturais para conhecer a cidade."
      image={images.ponto1}
      filters={["Mirante", "Cultura", "Lazer"]}
    />
  ),
});
