import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { categoryMeta } from "@/data/places";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-primary text-primary-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal">
              <MapPin className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold">Go Caraguá</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-primary-foreground/70">
            Guia turístico digital de Caraguatatuba (SP). Protótipo acadêmico desenvolvido para um Projeto
            Integrador — os dados exibidos são demonstrativos.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Navegação</h4>
          <ul className="mt-4 space-y-2 text-sm text-primary-foreground/70">
            <li><Link to="/" className="hover:text-primary-foreground">Início</Link></li>
            <li><Link to="/mapa" className="hover:text-primary-foreground">Mapa</Link></li>
            <li><Link to="/calendario" className="hover:text-primary-foreground">Calendário</Link></li>
            <li><Link to="/sobre" className="hover:text-primary-foreground">Sobre nós</Link></li>
            <li><Link to="/perfil" className="hover:text-primary-foreground">Meu perfil</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Categorias</h4>
          <ul className="mt-4 space-y-2 text-sm text-primary-foreground/70">
            {Object.values(categoryMeta).map((c) => (
              <li key={c.path}><Link to={c.path} className="hover:text-primary-foreground">{c.plural}</Link></li>
            ))}
            <li><Link to="/calendario" className="hover:text-primary-foreground">Eventos</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="container-page py-5 text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} Go Caraguá · Projeto acadêmico sem fins comerciais.
        </div>
      </div>
    </footer>
  );
}
