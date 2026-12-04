
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { MessageCircle, Send, Star } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { API_BASE_URL } from "@/lib/api";

const API_URL = `${API_BASE_URL}/api/interacoes`;

interface Comentario {
  id: number;
  usuario_id: number;
  usuario_nome: string;
  conteudo: string;
  criado_em: string;
}

interface InteracoesResponse {
  local: {
    id: number;
    slug: string;
    nome: string;
  };
  mediaAvaliacoes: number;
  totalAvaliacoes: number;
  comentarios: Comentario[];
}

export function PlaceReviews({ slug }: { slug: string }) {
  const { usuario, token, loading: authLoading } = useAuth();

  const [dados, setDados] = useState<InteracoesResponse | null>(null);
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [enviandoAvaliacao, setEnviandoAvaliacao] = useState(false);
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  async function carregarInteracoes() {
    try {
      setCarregando(true);
      setErro("");

      const response = await fetch(`${API_URL}/${encodeURIComponent(slug)}`);
      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(resultado.erro || "Não foi possível carregar as avaliações.");
      }

      setDados(resultado);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao carregar as avaliações."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarInteracoes();
  }, [slug]);

  async function enviarAvaliacao() {
    if (!token || nota < 1 || nota > 5) return;

    try {
      setEnviandoAvaliacao(true);
      setErro("");
      setMensagem("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(slug)}/avaliacoes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ nota }),
        }
      );

      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(resultado.erro || "Não foi possível enviar sua avaliação.");
      }

      setMensagem("Sua avaliação foi registrada com sucesso!");
      await carregarInteracoes();
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao enviar sua avaliação."
      );
    } finally {
      setEnviandoAvaliacao(false);
    }
  }

  async function enviarComentario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token || !comentario.trim()) return;

    try {
      setEnviandoComentario(true);
      setErro("");
      setMensagem("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(slug)}/comentarios`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ conteudo: comentario.trim() }),
        }
      );

      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(resultado.erro || "Não foi possível publicar o comentário.");
      }

      setComentario("");
      setMensagem("Comentário publicado com sucesso!");
      await carregarInteracoes();
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao publicar o comentário."
      );
    } finally {
      setEnviandoComentario(false);
    }
  }

  function formatarData(data: string) {
    return new Date(data).toLocaleDateString("pt-BR");
  }

  return (
    <section className="mt-8 border-t pt-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-xl font-bold">
          Avaliações e comentários
        </h3>
        <MessageCircle className="h-5 w-5 text-primary" />
      </div>

      {carregando ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Carregando avaliações...
        </p>
      ) : erro && !dados ? (
        <p className="mt-4 text-sm text-destructive">{erro}</p>
      ) : (
        <>
          <div className="mt-4 rounded-xl bg-muted p-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold">
                {dados?.mediaAvaliacoes.toFixed(1) ?? "0.0"}
              </span>
              <div>
                <div className="flex gap-0.5 text-amber-500">
                  {[1, 2, 3, 4, 5].map((estrela) => (
                    <Star
                      key={estrela}
                      className="h-4 w-4"
                      fill={
                        estrela <= Math.round(dados?.mediaAvaliacoes ?? 0)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  {dados?.totalAvaliacoes ?? 0} avaliação(ões)
                </p>
              </div>
            </div>
          </div>

          {!authLoading && usuario ? (
            <div className="mt-5 space-y-5">
              <div>
                <p className="text-sm font-semibold">
                  Qual é a sua avaliação?
                </p>

                <div className="mt-2 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((estrela) => (
                    <button
                      key={estrela}
                      type="button"
                      onClick={() => setNota(estrela)}
                      aria-label={`Avaliar com ${estrela} estrelas`}
                      className="rounded p-1 text-amber-500 hover:bg-muted"
                    >
                      <Star
                        className="h-7 w-7"
                        fill={estrela <= nota ? "currentColor" : "none"}
                      />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={enviarAvaliacao}
                  disabled={nota === 0 || enviandoAvaliacao}
                  className="mt-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {enviandoAvaliacao ? "Enviando..." : "Enviar avaliação"}
                </button>
              </div>

              <form onSubmit={enviarComentario}>
                <label
                  htmlFor="comentario-local"
                  className="text-sm font-semibold"
                >
                  Deixe seu comentário
                </label>

                <textarea
                  id="comentario-local"
                  value={comentario}
                  onChange={(event) => setComentario(event.target.value)}
                  maxLength={2000}
                  rows={3}
                  placeholder="Conte como foi sua experiência neste local..."
                  className="mt-2 w-full resize-y rounded-xl border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                />

                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-xs text-muted-foreground">
                    {comentario.length}/2000 caracteres
                  </span>

                  <button
                    type="submit"
                    disabled={!comentario.trim() || enviandoComentario}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    {enviandoComentario ? "Publicando..." : "Publicar"}
                  </button>
                </div>
              </form>
            </div>
          ) : !authLoading ? (
            <div className="mt-5 rounded-xl border p-4">
              <p className="text-sm text-muted-foreground">
                Entre na sua conta para avaliar este local e deixar um comentário.
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
                <Link to="/login" className="text-primary hover:underline">
                  Entrar
                </Link>
                <Link to="/cadastro" className="text-primary hover:underline">
                  Criar conta
                </Link>
              </div>
            </div>
          ) : null}

          {mensagem && (
            <p className="mt-4 text-sm text-green-700">{mensagem}</p>
          )}

          {erro && (
            <p className="mt-4 text-sm text-destructive">{erro}</p>
          )}

          <div className="mt-6">
            <h4 className="font-semibold">
              Comentários ({dados?.comentarios.length ?? 0})
            </h4>

            {dados?.comentarios.length ? (
              <div className="mt-3 space-y-3">
                {dados.comentarios.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold">
                        {item.usuario_nome}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {formatarData(item.criado_em)}
                      </span>
                    </div>

                    <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/80">
                      {item.conteudo}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Ainda não há comentários. Seja o primeiro a compartilhar sua experiência!
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
