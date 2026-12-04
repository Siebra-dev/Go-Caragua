// Dados locais de demonstração. Estrutura pensada para ser substituída por
// respostas de uma futura API REST (ex.: GET /api/places?category=praia).
import hero from "@/assets/hero.jpg";
import praia1 from "@/assets/praia1.jpg";
import praia2 from "@/assets/praia2.jpg";
import praia3 from "@/assets/praia3.jpg";
import hosp1 from "@/assets/hosp1.jpg";
import hosp2 from "@/assets/hosp2.jpg";
import gastro1 from "@/assets/gastro1.jpg";
import gastro2 from "@/assets/gastro2.jpg";
import ponto1 from "@/assets/ponto1.jpg";
import ponto2 from "@/assets/ponto2.jpg";
import trilha1 from "@/assets/trilha1.jpg";
import trilha2 from "@/assets/trilha2.jpg";
import evento1 from "@/assets/evento1.jpg";
import evento2 from "@/assets/evento2.jpg";

export const images = { hero, praia1, praia2, praia3, hosp1, hosp2, gastro1, gastro2, ponto1, ponto2, trilha1, trilha2, evento1, evento2 };

export type CategoryKey = "praia" | "hospedagem" | "gastronomia" | "ponto" | "trilha";

export interface Place {
  id: string;
  name: string;
  category: CategoryKey;
  type: string; // subtipo (ex.: Pousada, Frutos do mar)
  location: string;
  description: string;
  image: string;
  tags: string[];
  /**
   * Posição no mapa ilustrativo (`x` e `y`, em %) e, quando cadastradas,
   * coordenadas geográficas usadas pelo mapa interativo.
   */
  map: { x: number; y: number; latitude?: number; longitude?: number };
  /** true quando o nome/local é de conhecimento público; descrições seguem demonstrativas */
  verified: boolean;
  difficulty?: string;
}

export const categoryMeta: Record<CategoryKey, { label: string; plural: string; path: string; color: string }> = {
  praia: { label: "Praia", plural: "Praias", path: "/praias", color: "bg-cat-praia" },
  hospedagem: { label: "Hospedagem", plural: "Hospedagens", path: "/hospedagens", color: "bg-cat-hospedagem" },
  gastronomia: { label: "Gastronomia", plural: "Gastronomia", path: "/gastronomia", color: "bg-cat-gastronomia" },
  ponto: { label: "Ponto turístico", plural: "Pontos Turísticos", path: "/pontos-turisticos", color: "bg-cat-ponto" },
  trilha: { label: "Trilha e natureza", plural: "Trilhas e Natureza", path: "/trilhas", color: "bg-cat-trilha" },
};

export const places: Place[] = [
  // Praias (nomes reais; características demonstrativas)
  { id: "martim-de-sa", name: "Praia Martim de Sá", category: "praia", type: "Praia urbana", location: "Região Norte, próxima ao centro", description: "Faixa de areia conhecida por ondas e pela movimentação de surfistas. Boa opção para quem busca esportes no mar.", image: praia2, tags: ["Atividades", "Estrutura"], map: { x: 58, y: 30 }, verified: true },
  { id: "cocanha", name: "Praia da Cocanha", category: "praia", type: "Praia de enseada", location: "Região Norte", description: "Mar geralmente mais calmo e paisagem cercada de vegetação. Ponto de partida de passeios até a ilha próxima.", image: praia1, tags: ["Tranquilidade", "Atividades"], map: { x: 74, y: 14 }, verified: true },
  { id: "mococa", name: "Praia da Mococa", category: "praia", type: "Praia de enseada", location: "Região Norte, divisa com Ubatuba", description: "Praia de águas tranquilas, cercada pela Mata Atlântica, ideal para famílias e para curtir a natureza.", image: hero, tags: ["Tranquilidade"], map: { x: 84, y: 8 }, verified: true },
  { id: "tabatinga", name: "Praia da Tabatinga", category: "praia", type: "Praia de enseada", location: "Extremo norte da cidade", description: "Enseada de areia clara e mar calmo, com quiosques e opções de lazer para toda a família.", image: praia3, tags: ["Estrutura", "Tranquilidade"], map: { x: 90, y: 4 }, verified: true },
  { id: "prainha", name: "Prainha", category: "praia", type: "Praia pequena", location: "Região Norte", description: "Pequena faixa de areia, com clima reservado e vista para as montanhas. Ótima para um dia tranquilo.", image: praia1, tags: ["Tranquilidade"], map: { x: 66, y: 22 }, verified: true },
  { id: "indaia", name: "Praia do Indaiá", category: "praia", type: "Praia urbana", location: "Região Central", description: "Praia central com calçadão, quiosques e fácil acesso a comércio e serviços.", image: praia3, tags: ["Estrutura", "Atividades"], map: { x: 50, y: 44 }, verified: true },

  // Hospedagens (fictícias)
  { id: "pousada-mare", name: "Pousada Maré Mansa", category: "hospedagem", type: "Pousada", location: "Região Norte (exemplo)", description: "Pousada com jardim tropical e piscina, a poucos passos da praia. Exemplo demonstrativo.", image: hosp1, tags: ["Pousada"], map: { x: 70, y: 20 }, verified: false },
  { id: "hotel-orla", name: "Hotel Orla Azul", category: "hospedagem", type: "Hotel", location: "Região Central (exemplo)", description: "Quartos com varanda e vista para o mar, próximo ao calçadão. Exemplo demonstrativo.", image: hosp2, tags: ["Hotel"], map: { x: 46, y: 48 }, verified: false },
  { id: "resort-serra", name: "Resort Serra & Mar", category: "hospedagem", type: "Resort", location: "Região Sul (exemplo)", description: "Complexo de lazer entre a serra e o mar, com áreas para crianças. Exemplo demonstrativo.", image: hero, tags: ["Resort"], map: { x: 28, y: 68 }, verified: false },
  { id: "apto-indaia", name: "Apartamentos Vista Indaiá", category: "hospedagem", type: "Apartamento", location: "Região Central (exemplo)", description: "Apartamentos para temporada, com cozinha equipada. Exemplo demonstrativo.", image: hosp2, tags: ["Apartamento"], map: { x: 54, y: 40 }, verified: false },
  { id: "pousada-cocanha", name: "Pousada Recanto da Ilha", category: "hospedagem", type: "Pousada", location: "Região Norte (exemplo)", description: "Ambiente familiar com café regional e redário. Exemplo demonstrativo.", image: hosp1, tags: ["Pousada"], map: { x: 78, y: 16 }, verified: false },

  // Gastronomia (fictícios)
  { id: "rest-caicara", name: "Cozinha Caiçara", category: "gastronomia", type: "Frutos do mar", location: "Região Central (exemplo)", description: "Moquecas e peixes preparados com receitas tradicionais do litoral. Exemplo demonstrativo.", image: gastro1, tags: ["Frutos do mar", "Restaurantes"], map: { x: 52, y: 46 }, verified: false },
  { id: "cafe-serra", name: "Café da Serra", category: "gastronomia", type: "Café", location: "Centro (exemplo)", description: "Cafés especiais, bolos caseiros e pão de queijo. Exemplo demonstrativo.", image: gastro2, tags: ["Cafés"], map: { x: 44, y: 52 }, verified: false },
  { id: "quiosque-sol", name: "Quiosque Sol Nascente", category: "gastronomia", type: "Lanches", location: "Orla (exemplo)", description: "Porções, sucos e lanches rápidos de frente para o mar. Exemplo demonstrativo.", image: praia3, tags: ["Lanches"], map: { x: 60, y: 34 }, verified: false },
  { id: "rest-mirante", name: "Restaurante Mirante", category: "gastronomia", type: "Cozinha brasileira", location: "Região Norte (exemplo)", description: "Pratos brasileiros com vista para a baía. Exemplo demonstrativo.", image: gastro1, tags: ["Restaurantes"], map: { x: 68, y: 26 }, verified: false },

  // Pontos turísticos (reais)
  { id: "morro-santo-antonio", name: "Morro Santo Antônio", category: "ponto", type: "Mirante", location: "Região Central", description: "Mirante com vista panorâmica da cidade e do litoral, conhecido como rampa de voo livre.", image: ponto1, tags: ["Mirante"], map: { x: 36, y: 40 }, verified: true },
  { id: "praca-candido-motta", name: "Praça Cândido Motta", category: "ponto", type: "Praça", location: "Centro", description: "Praça central da cidade, ponto de encontro e de eventos, próxima à igreja matriz.", image: ponto2, tags: ["Cultura"], map: { x: 42, y: 56 }, verified: true },
  { id: "museu-arte-cultura", name: "Espaço cultural (exemplo)", category: "ponto", type: "Espaço cultural", location: "Centro (exemplo)", description: "Exemplo de espaço cultural com exposições e oficinas. Informação demonstrativa.", image: evento2, tags: ["Cultura"], map: { x: 40, y: 60 }, verified: false },
  { id: "orla-centro", name: "Orla do Centro", category: "ponto", type: "Passeio", location: "Centro", description: "Calçadão à beira-mar para caminhar, pedalar e apreciar o pôr do sol.", image: hero, tags: ["Lazer"], map: { x: 48, y: 58 }, verified: true },

  // Trilhas e natureza
  { id: "serra-do-mar", name: "Parque Estadual da Serra do Mar", category: "trilha", type: "Parque estadual", location: "Núcleo Caraguatatuba", description: "Área de preservação da Mata Atlântica com trilhas e cachoeiras. Consulte o parque sobre acesso e horários.", image: trilha1, tags: ["Cachoeiras", "Mata Atlântica"], map: { x: 18, y: 30 }, verified: true },
  { id: "trilha-mirante", name: "Trilha do mirante (exemplo)", category: "trilha", type: "Trilha", location: "Região Norte (exemplo)", description: "Exemplo de trilha com vista para o mar e ilhas. Dificuldade não verificada.", image: trilha2, tags: ["Mirantes"], map: { x: 80, y: 24 }, verified: false },
  { id: "ilha-tamandua", name: "Ilha do Tamanduá", category: "trilha", type: "Ilha", location: "Em frente à Praia da Cocanha", description: "Ilha próxima à costa, procurada para passeios de barco e caiaque. Consulte condições locais.", image: praia1, tags: ["Ilhas"], map: { x: 88, y: 20 }, verified: true },
  { id: "cachoeira-exemplo", name: "Cachoeira da mata (exemplo)", category: "trilha", type: "Cachoeira", location: "Região Sul (exemplo)", description: "Exemplo de cachoeira com poço natural. Informação demonstrativa.", image: trilha1, tags: ["Cachoeiras"], map: { x: 14, y: 58 }, verified: false },
];

export const getPlaces = (category?: CategoryKey) => (category ? places.filter((p) => p.category === category) : places);
export const getPlace = (id: string) => places.find((p) => p.id === id);
