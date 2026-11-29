// Eventos FICTÍCIOS para demonstração. As datas são calculadas a partir do mês atual.
import { images } from "./places";

export type EventCategory = "Música" | "Cultura" | "Gastronomia" | "Lazer";

export interface DemoEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: Date;
  time: string;
  location: string;
  description: string;
  image: string;
}

const base = new Date();
const d = (monthOffset: number, day: number) => new Date(base.getFullYear(), base.getMonth() + monthOffset, day);

export const events: DemoEvent[] = [
  { id: "e1", title: "Sons da Orla", category: "Música", date: d(0, 8), time: "19h", location: "Orla do Centro", description: "Exemplo de apresentação musical ao ar livre na orla.", image: images.evento1 },
  { id: "e2", title: "Feira de Sabores Caiçaras", category: "Gastronomia", date: d(0, 14), time: "11h às 20h", location: "Praça Cândido Motta", description: "Exemplo de feira com pratos típicos do litoral e artesanato.", image: images.evento2 },
  { id: "e3", title: "Passeio ecológico guiado", category: "Lazer", date: d(0, 21), time: "8h", location: "Serra do Mar", description: "Exemplo de atividade guiada de educação ambiental.", image: images.trilha2 },
  { id: "e4", title: "Mostra de cultura caiçara", category: "Cultura", date: d(0, 26), time: "15h", location: "Espaço cultural (exemplo)", description: "Exemplo de mostra com fotografia, dança e contação de histórias.", image: images.ponto2 },
  { id: "e5", title: "Festival de Frutos do Mar", category: "Gastronomia", date: d(1, 5), time: "12h às 22h", location: "Orla do Centro", description: "Exemplo de festival gastronômico.", image: images.gastro1 },
  { id: "e6", title: "Luau na praia", category: "Música", date: d(1, 12), time: "20h", location: "Praia da Cocanha", description: "Exemplo de luau com música acústica.", image: images.evento1 },
  { id: "e7", title: "Corrida da Orla", category: "Lazer", date: d(1, 19), time: "7h", location: "Praia do Indaiá", description: "Exemplo de corrida de rua à beira-mar.", image: images.praia3 },
  { id: "e8", title: "Encontro de artesãos", category: "Cultura", date: d(2, 3), time: "10h", location: "Praça Cândido Motta", description: "Exemplo de feira de artesanato local.", image: images.evento2 },
];
