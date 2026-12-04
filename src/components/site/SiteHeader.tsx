
import { Link } from "@tanstack/react-router";
import { MapPin, Menu, UserRound, X, ShieldCheck } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { API_BASE_URL } from "@/lib/api";

const nav = [
  { to: "/", label: "Início" },
  { to: "/mapa", label: "Mapa" },
  { to: "/calendario", label: "Calendário" },
  { to: "/sobre", label: "Sobre nós" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-primary-foreground shadow-soft">
        <MapPin className="h-5 w-5" strokeWidth={2.4} />
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-primary">
        Go <span className="text-teal">Caraguá</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { token, usuario } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function verificarAdmin() {
      if (!token || !usuario) {
        setIsAdmin(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/usuarios/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (ativo) setIsAdmin(false);
          return;
        }

        const dados = await response.json();

        if (ativo) {
          setIsAdmin(dados.usuario?.is_admin === true || dados.is_admin === true);
        }
      } catch (error) {
        console.error("Erro ao verificar administrador:", error);
        if (ativo) setIsAdmin(false);
      }
    }

    verificarAdmin();

    return () => {
      ativo = false;
    };
  }, [token, usuario]);

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="relative rounded-lg px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary data-[status=active]:text-primary data-[status=active]:after:absolute data-[status=active]:after:inset-x-4 data-[status=active]:after:-bottom-[13px] data-[status=active]:after:h-0.5 data-[status=active]:after:rounded-full data-[status=active]:after:bg-primary"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              to="/admin/locais"
              className="hidden items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 md:flex"
            >
              <ShieldCheck className="h-4 w-4" />
              Painel Administrativo
            </Link>
          )}

          <Link
            to="/perfil"
            aria-label="Meu perfil"
            className="grid h-10 w-10 place-items-center rounded-full border bg-secondary text-primary transition hover:bg-accent data-[status=active]:ring-2 data-[status=active]:ring-primary"
          >
            <UserRound className="h-5 w-5" />
          </Link>

          <button
            aria-label="Abrir menu"
            onClick={() => setOpen(!open)}
            className="grid h-10 w-10 place-items-center rounded-lg text-primary md:hidden"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t bg-card md:hidden">
          <div className="container-page flex flex-col py-2">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                activeOptions={{ exact: n.to === "/" }}
                className="rounded-lg px-3 py-3 font-semibold text-muted-foreground data-[status=active]:bg-secondary data-[status=active]:text-primary"
              >
                {n.label}
              </Link>
            ))}

            {isAdmin && (
              <Link
                to="/admin/locais"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-3 font-semibold text-primary hover:bg-secondary"
              >
                <ShieldCheck className="h-5 w-5" />
                Painel Administrativo
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
