import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { images } from "@/data/places";

export const Route = createFileRoute("/hospedagens")({
  head: () => ({
    meta: [
      { title: "Hospedagens em Caraguatatuba — Go Caraguá" },
      { name: "description", content: "Hotéis, pousadas, resorts e apartamentos para sua estadia em Caraguá." },
      { property: "og:title", content: "Hospedagens em Caraguatatuba — Go Caraguá" },
      { property: "og:description", content: "Filtre por tipo de hospedagem e veja comodidades." },
    ],
  }),
  component: () => (
    <CategoryPage
      category="hospedagem"
      title="Hospedagens"
      subtitle="Pousadas aconchegantes, hotéis à beira-mar e opções para toda a família."
      image={images.hosp1}
      filters={["Hotel", "Pousada", "Resort", "Apartamento"]}
      note="Todas as hospedagens desta página são fictícias. Preços, avaliações e disponibilidade não são exibidos neste protótipo."
    />
  ),
});
