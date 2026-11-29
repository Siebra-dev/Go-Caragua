import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { events, type DemoEvent, type EventCategory } from "@/data/events";
import { images } from "@/data/places";
import { EmptyState, PageBanner } from "@/components/site/PageBanner";
import { FilterChips } from "@/components/site/CategoryPage";
import { toast } from "sonner";

export const Route = createFileRoute("/calendario")({
  head: () => ({
    meta: [
      { title: "Eventos em Caraguatatuba — Go Caraguá" },
      { name: "description", content: "Calendário de eventos de demonstração: música, cultura, gastronomia e lazer." },
      { property: "og:title", content: "Eventos em Caraguatatuba — Go Caraguá" },
      { property: "og:description", content: "Navegue pelo calendário mensal de eventos." },
    ],
  }),
  component: CalendarPage,
});

const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const fmt = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long" });

function CalendarPage() {
  const today = new Date();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [cat, setCat] = useState("Todos");
  const [day, setDay] = useState<Date | null>(null);
  const [open, setOpen] = useState<DemoEvent | null>(null);

  const filtered = events.filter((e) => cat === "Todos" || e.category === (cat as EventCategory));
  const monthEvents = filtered.filter((e) => e.date.getMonth() === month.getMonth() && e.date.getFullYear() === month.getFullYear());
  const list = day ? monthEvents.filter((e) => sameDay(e.date, day)) : monthEvents;

  const cells = useMemo(() => {
    const first = month.getDay();
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);

  const shift = (n: number) => { setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1)); setDay(null); };

  return (
    <>
      <PageBanner title="Eventos em Caraguatatuba" subtitle="Acompanhe a agenda de música, cultura, gastronomia e lazer." image={images.evento1} />
      <section className="container-page mt-8">
        <p className="rounded-xl bg-secondary px-4 py-3 text-sm text-secondary-foreground">Todos os eventos abaixo são exemplos fictícios de demonstração, não eventos reais confirmados.</p>
        <div className="mt-6"><FilterChips options={["Música", "Cultura", "Gastronomia", "Lazer"]} value={cat} onChange={(v) => { setCat(v); setDay(null); }} /></div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[400px_1fr]">
          <div className="h-fit rounded-3xl border bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <button aria-label="Mês anterior" onClick={() => shift(-1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary"><ChevronLeft className="h-5 w-5" /></button>
              <p className="font-display font-semibold capitalize">{month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</p>
              <button aria-label="Próximo mês" onClick={() => shift(1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary"><ChevronRight className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground">{weekdays.map((w) => <span key={w}>{w}</span>)}</div>
            <div className="mt-2 grid grid-cols-7 gap-1">
              {cells.map((c, i) => {
                if (!c) return <span key={i} />;
                const has = monthEvents.some((e) => sameDay(e.date, c));
                const isSel = day && sameDay(day, c);
                return (
                  <button
                    key={i}
                    onClick={() => setDay(isSel ? null : c)}
                    className={`relative aspect-square rounded-xl text-sm font-medium transition ${isSel ? "bg-primary text-primary-foreground" : has ? "bg-accent font-bold text-primary hover:bg-sky/40" : "hover:bg-muted"} ${sameDay(c, today) && !isSel ? "ring-1 ring-primary" : ""}`}
                  >
                    {c.getDate()}
                    {has && <span className={`absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${isSel ? "bg-primary-foreground" : "bg-teal"}`} />}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><span className="h-3 w-3 rounded bg-accent" /> Dias com eventos</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{day ? `Eventos em ${fmt(day)}` : "Próximos eventos do mês"}</h2>
            <div className="mt-5 grid gap-4">
              {list.length === 0 && <EmptyState onReset={() => { setCat("Todos"); setDay(null); }} />}
              {list.map((e) => (
                <button key={e.id} onClick={() => setOpen(e)} className="group flex overflow-hidden rounded-2xl border bg-card text-left shadow-soft transition hover:shadow-lift">
                  <img src={e.image} alt={e.title} loading="lazy" className="w-32 shrink-0 object-cover sm:w-44" />
                  <div className="p-4">
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">{e.category}</span>
                    <h3 className="mt-2 text-lg font-semibold">{e.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><CalendarDays className="h-4 w-4" />{fmt(e.date)}</span>
                      <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{e.time}</span>
                      <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{e.location}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-lg overflow-hidden p-0">
          {open && (
            <>
              <img src={open.image} alt={open.title} className="aspect-[16/9] w-full object-cover" />
              <div className="p-6">
                <span className="rounded-full bg-cat-evento/20 px-2.5 py-0.5 text-xs font-semibold">Evento fictício · {open.category}</span>
                <DialogTitle className="mt-3 font-display text-2xl">{open.title}</DialogTitle>
                <DialogDescription className="mt-3 text-sm text-foreground/80">{open.description}</DialogDescription>
                <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{fmt(open.date)}</p>
                  <p className="flex items-center gap-2"><Clock className="h-4 w-4" />{open.time}</p>
                  <p className="flex items-center gap-2"><MapPin className="h-4 w-4" />{open.location}</p>
                </div>
                <button onClick={() => { toast.success("Lembrete salvo (demonstração)"); setOpen(null); }} className="mt-6 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Salvar lembrete</button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
