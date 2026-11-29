import { Link } from "@tanstack/react-router";
import { Heart, Map, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { categoryMeta, type Place } from "@/data/places";
import { useFavorites } from "@/lib/favorites";
import { DemoBadge } from "./PageBanner";
import { PlaceReviews } from "./PlaceReviews";

export function PlaceDialog({ place, onClose }: { place: Place | null; onClose: () => void }) {
  const { isFav, toggle } = useFavorites();
  return (
    <Dialog open={!!place} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-xl overflow-y-auto p-0">        {place && (
        <>
          <img src={place.image} alt={place.name} className="aspect-[16/9] w-full object-cover" />
          <div className="p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold text-on-photo ${categoryMeta[place.category].color}`}>{categoryMeta[place.category].label}</span>
              <DemoBadge verified={place.verified} />
            </div>
            <DialogTitle className="mt-3 font-display text-2xl">{place.name}</DialogTitle>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{place.location}</p>
            <DialogDescription className="mt-4 text-sm leading-relaxed text-foreground/80">{place.description}</DialogDescription>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">Tipo</dt><dd className="font-semibold">{place.type}</dd></div>
              <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">Características</dt><dd className="font-semibold">{place.tags.join(", ")}</dd></div>
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">
              {place.verified
                ? "Nome e localização de conhecimento público. Descrição resumida para fins de demonstração — confirme horários e condições com fontes oficiais."
                : "Estabelecimento fictício criado para demonstrar a interface."}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => toggle(place.id)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                <Heart className="h-4 w-4" fill={isFav(place.id) ? "currentColor" : "none"} />
                {isFav(place.id) ? "Remover dos favoritos" : "Favoritar"}
              </button>
              <Link to="/mapa" search={{ local: place.id }} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-primary hover:bg-secondary">
                <Map className="h-4 w-4" /> Ver no mapa
              </Link>
            </div>
            <PlaceReviews slug={place.id} />
          </div>
        </>
      )}
      </DialogContent>
    </Dialog>
  );
}
