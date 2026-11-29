
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { UserPlus, MapPin, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/cadastro")({
  head: () => ({
    meta: [
      { title: "Criar conta — Go Caraguá" },
      {
        name: "description",
        content: "Crie sua conta no Go Caraguá e participe da comunidade.",
      },
    ],
  }),
  component: Cadastro,
});

function Cadastro() {
  const navigate = useNavigate();
  const { cadastrar } = useAuth();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (senha !== confirmacao) {
      toast.error("As senhas não coincidem.");
      return;
    }

    if (senha.length < 8) {
      toast.error("A senha deve ter pelo menos 8 caracteres.");
      return;
    }

    setEnviando(true);

    try {
      await cadastrar(nome, email, senha);
      toast.success("Conta criada com sucesso!");
      await navigate({ to: "/perfil" });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível criar sua conta."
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
          <h1 className="mt-4 text-2xl font-bold">Faça parte do Go Caraguá</h1>
          <p className="mt-2 text-sm opacity-90">
            Crie sua conta e descubra novos lugares.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-8">
          <div>
            <label htmlFor="nome" className="mb-2 block text-sm font-semibold">
              Nome completo
            </label>
            <input
              id="nome"
              type="text"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              minLength={2}
              maxLength={100}
              required
              autoComplete="name"
              placeholder="Digite seu nome"
              className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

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
                minLength={8}
                maxLength={72}
                required
                autoComplete="new-password"
                placeholder="Mínimo de 8 caracteres"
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

          <div>
            <label
              htmlFor="confirmacao"
              className="mb-2 block text-sm font-semibold"
            >
              Confirmar senha
            </label>
            <input
              id="confirmacao"
              type="password"
              value={confirmacao}
              onChange={(event) => setConfirmacao(event.target.value)}
              minLength={8}
              maxLength={72}
              required
              autoComplete="new-password"
              placeholder="Digite a senha novamente"
              className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UserPlus className="h-5 w-5" />
            {enviando ? "Criando conta..." : "Criar minha conta"}
          </button>

          <p className="text-center text-sm text-muted-foreground">
            Já possui uma conta?{" "}
            <Link
              to="/login"
              className="font-semibold text-primary hover:underline"
            >
              Entrar
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}
