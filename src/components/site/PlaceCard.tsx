import { Heart, MapPin } from "lucide-react";
import { categoryMeta, type Place } from "@/data/places";
import { useFavorites } from "@/lib/favorites";
import { DemoBadge } from "./PageBanner";

export function FavButton({ id, className = "" }: { id: string; className?: string }) {
  const { isFav, toggle } = useFavorites();
  const fav = isFav(id);
  return (
    <button
      aria-label={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      onClick={(e) => { e.stopPropagation(); toggle(id); }}
      className={`grid h-9 w-9 place-items-center rounded-full bg-card/95 shadow-soft transition active:scale-90 ${fav ? "text-destructive" : "text-muted-foreground hover:text-destructive"} ${className}`}
    >
      <Heart className="h-4 w-4" fill={fav ? "currentColor" : "none"} />
    </button>
  );
}

export function PlaceCard({ place, onOpen }: { place: Place; onOpen: (p: Place) => void }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={place.image} alt={place.name} loading="lazy" width={1024} height={768} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <FavButton id={place.id} className="absolute right-3 top-3" />
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold text-on-photo ${categoryMeta[place.category].color}`}>{place.type}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold leading-tight">{place.name}</h3>
        </div>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" />{place.location}</p>
        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{place.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {place.tags.map((t) => <span key={t} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">{t}</span>)}
          <DemoBadge verified={place.verified} />
        </div>
        <button onClick={() => onOpen(place)} className="mt-5 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
          Ver detalhes
        </button>
      </div>
    </article>
  );
}
