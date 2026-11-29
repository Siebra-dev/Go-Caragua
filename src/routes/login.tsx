
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { LogIn, MapPin, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — Go Caraguá" },
      {
        name: "description",
        content: "Entre na sua conta do Go Caraguá.",
      },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEnviando(true);

    try {
      await login(email, senha);
      toast.success("Login realizado com sucesso!");
      await navigate({ to: "/perfil" });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível realizar o login."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="container-page flex min-h-[75vh] items-center justify-center py-12">
      <section className="w-full max-w-md overflow-hidden rounded-3xl border bg-card shadow-soft">
        <div className="bg-brand px-8 py-7 text-center text-primary-foreground">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/15">
            <MapPin className="h-7 w-7" />
          </div>

          <h1 className="mt-4 text-2xl font-bold">Bem-vindo de volta!</h1>

          <p className="mt-2 text-sm opacity-90">
            Entre na sua conta para continuar explorando.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-8">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold">
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={150}
              required
              autoComplete="email"
              placeholder="seuemail@exemplo.com"
              className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label htmlFor="senha" className="mb-2 block text-sm font-semibold">
              Senha
            </label>

            <div className="relative">
              <input
                id="senha"
                type={mostrarSenha ? "text" : "password"}
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                maxLength={72}
                required
                autoComplete="current-password"
                placeholder="Digite sua senha"
                className="w-full rounded-xl border bg-background px-4 py-3 pr-12 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />

              <button
                type="button"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {mostrarSenha ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-5 w-5" />
            {enviando ? "Entrando..." : "Entrar na minha conta"}
          </button>

          <p className="text-center text-sm text-muted-foreground">
            Ainda não possui uma conta?{" "}
            <Link
              to="/cadastro"
              className="font-semibold text-primary hover:underline"
            >
              Criar conta
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}
