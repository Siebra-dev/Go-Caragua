import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/site/CategoryPage";
import { images } from "@/data/places";

export const Route = createFileRoute("/praias")({
  head: () => ({
    meta: [
      { title: "Praias de Caraguatatuba — Go Caraguá" },
      { name: "description", content: "Conheça praias como Martim de Sá, Cocanha, Mococa, Tabatinga e Prainha." },
      { property: "og:title", content: "Praias de Caraguatatuba — Go Caraguá" },
      { property: "og:description", content: "Encontre a praia ideal por estrutura, tranquilidade e atividades." },
    ],
  }),
  component: () => (
    <CategoryPage
      category="praia"
      title="Praias"
      subtitle="Do mar calmo das enseadas às ondas para o surfe: encontre a praia ideal para o seu dia."
      image={images.praia1}
      filters={["Estrutura", "Tranquilidade", "Atividades"]}
      note="Os nomes das praias são reais. Características e descrições são resumos demonstrativos — confirme condições do mar e balneabilidade em fontes oficiais."
    />
  ),
});
