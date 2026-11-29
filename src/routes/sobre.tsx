import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Compass, GraduationCap, Target } from "lucide-react";
import { categoryMeta, images } from "@/data/places";
import { PageBanner } from "@/components/site/PageBanner";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre o Go Caraguá — Projeto Integrador" },
      { name: "description", content: "Conheça o propósito, a missão e a proposta do guia turístico digital Go Caraguá." },
      { property: "og:title", content: "Sobre o Go Caraguá" },
      { property: "og:description", content: "Um projeto acadêmico para facilitar a descoberta de Caraguatatuba." },
    ],
  }),
  component: About,
});

const pillars = [
  { icon: Target, title: "Missão", text: "Facilitar a descoberta dos atrativos turísticos de Caraguatatuba, reunindo informações úteis em um só lugar." },
  { icon: Compass, title: "Proposta de valor", text: "Ajudar visitantes e moradores a planejar passeios com uma navegação simples, visual e organizada por categorias." },
  { icon: BookOpen, title: "Informação clara", text: "Diferenciar dados verificados de conteúdos demonstrativos, com transparência sobre o que é exemplo." },
];

function About() {
  return (
    <>
      <PageBanner title="Sobre nós" subtitle="Um guia digital feito para quem quer viver Caraguatatuba de verdade." image={images.trilha2} />
      <section className="container-page mt-16 grid gap-6 md:grid-cols-3">
        {pillars.map((p) => (
          <div key={p.title} className="rounded-2xl border bg-card p-6 shadow-soft">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary"><p.icon className="h-5 w-5" /></span>
            <h2 className="mt-4 text-xl font-bold">{p.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{p.text}</p>
          </div>
        ))}
      </section>
      <section className="container-page mt-16 grid gap-10 lg:grid-cols-2 lg:items-center">
        <img src={images.ponto2} alt="Praça em cidade litorânea" loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift" />
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground"><GraduationCap className="h-4 w-4" />Iniciativa acadêmica</span>
          <h2 className="mt-4 text-3xl font-bold">Um Projeto Integrador escolar</h2>
          <p className="mt-4 text-muted-foreground">
            O Go Caraguá é um protótipo desenvolvido como primeira entrega de um Projeto Integrador. Nesta etapa, o foco é a experiência visual e a navegação. Os dados são locais e demonstrativos, e a estrutura foi pensada para receber uma API no futuro.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">O projeto não possui parcerias institucionais nem certificações.</p>
          <h3 className="mt-8 font-semibold">Categorias atendidas</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.values(categoryMeta).map((c) => (
              <Link key={c.path} to={c.path} className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm font-semibold hover:border-primary">
                <span className={`h-2.5 w-2.5 rounded-full ${c.color}`} />{c.plural}
              </Link>
            ))}
            <Link to="/calendario" className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm font-semibold hover:border-primary"><span className="h-2.5 w-2.5 rounded-full bg-cat-evento" />Eventos</Link>
          </div>
        </div>
      </section>
    </>
  );
}
