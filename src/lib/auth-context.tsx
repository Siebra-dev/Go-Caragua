
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { API_BASE_URL } from "@/lib/api";

const API_URL = `${API_BASE_URL}/api/usuarios`;
const STORAGE_KEY = "go-caragua-auth";

interface Usuario {
  id: number;
  nome: string;
  email: string;
}

interface AuthResponse {
  mensagem: string;
  usuario: Usuario;
  token: string;
}

interface AuthContextData {
  usuario: Usuario | null;
  token: string | null;
  loading: boolean;
  cadastrar: (
    nome: string,
    email: string,
    senha: string
  ) => Promise<void>;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const sessao = localStorage.getItem(STORAGE_KEY);

      if (sessao) {
        const dados = JSON.parse(sessao) as AuthResponse;

        if (dados.usuario && dados.token) {
          setUsuario(dados.usuario);
          setToken(dados.token);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (error) {
      console.error("Erro ao recuperar sessão:", error);
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const salvarSessao = useCallback((dados: AuthResponse) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
    setUsuario(dados.usuario);
    setToken(dados.token);
  }, []);

  const cadastrar = useCallback(
    async (nome: string, email: string, senha: string) => {
      const response = await fetch(`${API_URL}/cadastro`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nome, email, senha }),
      });

      const dados = await response.json();

      if (!response.ok) {
        throw new Error(dados.erro || "Não foi possível realizar o cadastro.");
      }

      salvarSessao(dados);
    },
    [salvarSessao]
  );

  const login = useCallback(
    async (email: string, senha: string) => {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, senha }),
      });

      const dados = await response.json();

      if (!response.ok) {
        throw new Error(dados.erro || "Não foi possível realizar o login.");
      }

      salvarSessao(dados);
    },
    [salvarSessao]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUsuario(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({
      usuario,
      token,
      loading,
      cadastrar,
      login,
      logout,
    }),
    [usuario, token, loading, cadastrar, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth precisa estar dentro de AuthProvider.");
  }

  return context;
}
