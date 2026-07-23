import type { Fase } from "@/lib/types";

export const DEFAULT_FASES: Fase[] = [
  {
    numero: 1,
    nome: "Base & Liberação",
    semana_inicio: 1,
    semana_fim: 4,
    descricao:
      "Avaliação de fisio, fortalecimento de adutor/joelho, mobilidade. Sem trabalho explosivo pesado.",
  },
  {
    numero: 2,
    nome: "Construção de Potência",
    semana_inicio: 5,
    semana_fim: 8,
    descricao: "Pliometria e sprints entram gradualmente, conforme liberação.",
  },
  {
    numero: 3,
    nome: "Pico & Transferência",
    semana_inicio: 9,
    semana_fim: 12,
    descricao:
      "Intensidade máxima nos treinos, transferência direta pro jogo de sábado.",
  },
];

// day_of_week: 0 = domingo ... 6 = sábado (mesma convenção de Date.getDay()).
export const DAY_FOCUS: Record<
  number,
  { titulo: string; gruposMusculares: string[]; duracaoMin: number }
> = {
  1: {
    titulo: "Posterior, glúteo e core",
    gruposMusculares: ["posterior de coxa", "gluteo", "core"],
    duracaoMin: 35,
  },
  3: {
    titulo: "Força de perna + potência",
    gruposMusculares: ["perna"],
    duracaoMin: 50,
  },
  4: {
    titulo: "Velocidade e reação",
    gruposMusculares: ["velocidade", "agilidade"],
    duracaoMin: 45,
  },
  5: {
    titulo: "Mobilidade e prevenção",
    gruposMusculares: ["adutor", "quadril", "tornozelo", "mobilidade"],
    duracaoMin: 30,
  },
};

export const DAY_NAMES = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

export function computeCurrentWeek(dataInicio: string, today = new Date()): number {
  const start = new Date(`${dataInicio}T00:00:00`);
  const diffDays = Math.floor((today.getTime() - start.getTime()) / 86_400_000);
  return Math.min(12, Math.max(1, Math.floor(diffDays / 7) + 1));
}

export function computeCurrentFase(fases: Fase[], week: number): Fase | undefined {
  return (
    fases.find((f) => week >= f.semana_inicio && week <= f.semana_fim) ??
    fases[fases.length - 1]
  );
}
