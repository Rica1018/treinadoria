export type Profile = {
  id: string;
  user_id: string;
  recorded_at: string;
  altura_cm: number | null;
  peso_kg: number | null;
  peito_cm: number | null;
  cintura_cm: number | null;
  quadril_cm: number | null;
  braco_cm: number | null;
  coxa_cm: number | null;
  panturrilha_cm: number | null;
};

export type Fase = {
  numero: number;
  nome: string;
  semana_inicio: number;
  semana_fim: number;
  descricao: string;
};

export type Objective = {
  id: string;
  user_id: string;
  nome: string;
  data_inicio: string;
  data_fim: string | null;
  status: "active" | "completed" | "archived";
  metas: string | null;
  fases: Fase[];
};

export type ExerciseLibraryItem = {
  id: string;
  nome: string;
  grupo_muscular: string;
  equipamento: string | null;
  tags_restricao: string[];
  fase_minima: number;
  descricao: string | null;
};

export type WorkoutPlan = {
  id: string;
  objective_id: string;
  day_of_week: number;
  titulo: string;
  fase: number;
  duracao_min: number | null;
  status: "draft" | "approved" | "synced";
};

export type WorkoutPlanExercise = {
  id: string;
  workout_plan_id: string;
  exercise_id: string;
  ordem: number;
  series: number | null;
  repeticoes: string | null;
  notas: string | null;
};

export const FOOD_TAGS = [
  "comida caseira",
  "fast food",
  "refrigerante",
  "sem exceções",
] as const;

export type DailyLog = {
  id: string;
  user_id: string;
  data: string;
  agua_ml: number;
  peso_kg: number | null;
  alimentacao_tags: string[];
  nota: string | null;
};

export type DailyLogExercise = {
  id: string;
  daily_log_id: string;
  workout_plan_exercise_id: string;
  concluido: boolean;
};
