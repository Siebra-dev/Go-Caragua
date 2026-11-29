import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { images } from "@/data/places";

export const Route = createFileRoute("/trilhas")({
  head: () => ({
    meta: [
      { title: "Trilhas e Natureza em Caraguatatuba — Go Caraguá" },
      { name: "description", content: "Serra do Mar, cachoeiras, ilhas e mirantes naturais de Caraguá." },
      { property: "og:title", content: "Trilhas e Natureza — Go Caraguá" },
      { property: "og:description", content: "Atrativos naturais entre a serra e o mar." },
    ],
  }),
  component: () => (
    <CategoryPage
      category="trilha"
      title="Trilhas e Natureza"
      subtitle="Mata Atlântica, cachoeiras e vistas incríveis entre a serra e o mar."
      image={images.trilha2}
      filters={["Cachoeiras", "Mirantes", "Ilhas", "Mata Atlântica"]}
      note="Não exibimos condições atuais de acesso, segurança ou nível de dificuldade sem dados confiáveis. Consulte o Parque Estadual da Serra do Mar e guias credenciados antes de sair."
    />
  ),
});
