import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BedDouble, CalendarDays, Landmark, MapPin, Mountain, Utensils, Waves } from "lucide-react";
import { categoryMeta, images, places } from "@/data/places";
import { IllustrativeMap } from "@/components/site/IllustrativeMap";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Go Caraguá — Descubra Caraguatatuba" },
      { name: "description", content: "Guia digital de Caraguatatuba: praias, natureza, cultura, gastronomia e eventos em um só lugar." },
      { property: "og:title", content: "Go Caraguá — Descubra Caraguatatuba" },
      { property: "og:description", content: "Praias, natureza, cultura e muito mais. Tudo em um só lugar!" },
    ],
  }),
  component: Index,
});

const quick = [
  { to: "/praias", label: "Praias", icon: Waves, color: "bg-cat-praia" },
  { to: "/calendario", label: "Eventos", icon: CalendarDays, color: "bg-cat-evento" },
  { to: "/hospedagens", label: "Hospedagens", icon: BedDouble, color: "bg-cat-hospedagem" },
  { to: "/gastronomia", label: "Gastronomia", icon: Utensils, color: "bg-cat-gastronomia" },
  { to: "/pontos-turisticos", label: "Pontos Turísticos", icon: Landmark, color: "bg-cat-ponto" },
  { to: "/trilhas", label: "Trilhas e Natureza", icon: Mountain, color: "bg-cat-trilha" },
] as const;

const showcase = [
  { to: "/praias", title: "Praias", text: "Enseadas calmas e ondas para o surfe", image: images.praia1 },
  { to: "/trilhas", title: "Trilhas e Natureza", text: "Mata Atlântica e cachoeiras", image: images.trilha2 },
  { to: "/gastronomia", title: "Gastronomia", text: "Sabores caiçaras e frutos do mar", image: images.gastro1 },
  { to: "/pontos-turisticos", title: "Pontos Turísticos", text: "Mirantes, praças e cultura", image: images.ponto1 },
  { to: "/hospedagens", title: "Hospedagens", text: "Pousadas, hotéis e resorts", image: images.hosp1 },
] as const;

function Index() {
  return (
    <>
      <section className="relative overflow-hidden">
        <img src={images.hero} alt="Litoral de Caraguatatuba com a Serra do Mar ao fundo" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-photo-overlay" />
        <div className="container-page relative flex min-h-[560px] flex-col justify-center py-20 text-on-photo md:min-h-[640px]">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-on-photo/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <MapPin className="h-3.5 w-3.5" /> Litoral Norte de São Paulo
          </span>
          <h1 className="mt-5 max-w-2xl text-5xl font-bold leading-[1.05] md:text-7xl">Descubra Caraguatatuba</h1>
          <p className="mt-5 max-w-lg text-lg text-on-photo/85 md:text-xl">Praias, natureza, cultura e muito mais. Tudo em um só lugar!</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/mapa" className="inline-flex items-center gap-2 rounded-full bg-card px-6 py-3.5 font-semibold text-primary shadow-lift transition hover:-translate-y-0.5">
              Explore a cidade <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/calendario" className="inline-flex items-center gap-2 rounded-full border border-on-photo/40 px-6 py-3.5 font-semibold transition hover:bg-on-photo/10">
              Ver eventos
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page relative -mt-14">
        <div className="grid grid-cols-2 gap-3 rounded-3xl border bg-card p-4 shadow-lift sm:grid-cols-3 lg:grid-cols-6">
          {quick.map((q) => (
            <Link key={q.to + q.label} to={q.to} className="group flex flex-col items-center gap-3 rounded-2xl p-4 text-center transition hover:bg-secondary">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl text-on-photo transition group-hover:scale-110 ${q.color}`}>
                <q.icon className="h-6 w-6" />
              </span>
              <span className="text-sm font-semibold">{q.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page mt-24 grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-teal">Seu guia digital</p>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">Tudo o que você precisa para viver o melhor de Caraguá</h2>
          <p className="mt-4 text-muted-foreground">
            O Go Caraguá reúne praias, trilhas, restaurantes, hospedagens e eventos em uma navegação simples, para você planejar passeios com mais facilidade.
          </p>
        </div>
        <div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { n: `${places.filter((p) => p.category === "praia").length}`, l: "praias no protótipo" },
              { n: `${places.length}`, l: "locais cadastrados no protótipo" },
              { n: "6", l: "categorias para explorar" },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl border bg-card p-5 shadow-soft">
                <p className="font-display text-3xl font-bold text-primary">{s.n}</p>
                <p className="mt-1 text-xs text-muted-foreground">{s.l}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">* Indicadores ilustrativos referentes aos dados de demonstração deste protótipo, não estatísticas oficiais.</p>
        </div>
      </section>

      <section className="container-page mt-24">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">Explore o melhor de Caraguatatuba</h2>
            <p className="mt-2 text-muted-foreground">Escolha uma experiência e comece seu roteiro.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-4 md:grid-rows-2">
          {showcase.map((s, i) => (
            <Link key={s.to} to={s.to} className={`group relative overflow-hidden rounded-3xl ${i === 0 ? "aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto" : "aspect-[4/3]"}`}>
              <img src={s.image} alt={s.title} loading="lazy" width={1024} height={768} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-card-overlay" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-on-photo">
                <h3 className={`font-bold ${i === 0 ? "text-3xl" : "text-xl"}`}>{s.title}</h3>
                <p className="mt-1 text-sm text-on-photo/80">{s.text}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">Ver mais <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page mt-24 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-teal">Mapa</p>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">Veja onde ficam os pontos de interesse</h2>
          <p className="mt-4 text-muted-foreground">Uma prévia ilustrativa para localizar praias, restaurantes, hospedagens e trilhas ao longo do litoral.</p>
          <ul className="mt-6 grid grid-cols-2 gap-2 text-sm">
            {Object.values(categoryMeta).map((c) => (
              <li key={c.path} className="flex items-center gap-2"><span className={`h-3 w-3 rounded-full ${c.color}`} />{c.plural}</li>
            ))}
          </ul>
          <Link to="/mapa" className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90">
            Abrir mapa interativo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <IllustrativeMap items={places} className="aspect-[4/3]" />
      </section>
    </>
  );
}
