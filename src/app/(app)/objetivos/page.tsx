import { createClient } from "@/lib/supabase/server";
import type { Objective, WorkoutPlanExercise, ExerciseLibraryItem } from "@/lib/types";
import { computeCurrentFase, computeCurrentWeek, DAY_NAMES } from "@/lib/objective";
import { createDefaultObjective, regeneratePlanForPhase } from "./actions";

type PlanWithExercises = {
  id: string;
  day_of_week: number;
  titulo: string;
  fase: number;
  duracao_min: number | null;
  workout_plan_exercises: (WorkoutPlanExercise & { exercise_library: ExerciseLibraryItem })[];
};

export default async function ObjetivosPage() {
  const supabase = await createClient();
  const { data: objective } = await supabase
    .from("objectives")
    .select("*")
    .eq("status", "active")
    .maybeSingle<Objective>();

  if (!objective) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-xl font-semibold">Nenhum objetivo ativo</h1>
        <p className="max-w-md text-sm text-foreground/70">
          Crie o objetivo &quot;Volta ao Campo&quot; (12 semanas) para gerar o plano
          semanal a partir da biblioteca de exercícios.
        </p>
        <form action={createDefaultObjective}>
          <button className="rounded-lg bg-accent px-5 py-2 font-medium text-black">
            Criar objetivo &quot;Volta ao Campo&quot;
          </button>
        </form>
      </main>
    );
  }

  const week = computeCurrentWeek(objective.data_inicio);
  const currentFase = computeCurrentFase(objective.fases, week);

  const { data: plans } = await supabase
    .from("workout_plan")
    .select("*, workout_plan_exercises(*, exercise_library(*))")
    .eq("objective_id", objective.id)
    .order("day_of_week")
    .returns<PlanWithExercises[]>();

  const plansByDay = new Map((plans ?? []).map((p) => [p.day_of_week, p]));

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <section className="rounded-xl bg-card/60 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-semibold">{objective.nome}</h1>
          <span className="text-sm text-foreground/60">
            {objective.data_inicio} → {objective.data_fim}
          </span>
        </div>
        <p className="mt-2 text-sm text-foreground/70">{objective.metas}</p>
        <p className="mt-3 text-sm">
          Semana <span className="text-accent">{week}</span> de 12 — fase atual:{" "}
          <span className="text-accent">{currentFase?.nome}</span>
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Fases</h2>
        {objective.fases.map((fase) => (
          <div
            key={fase.numero}
            className={`rounded-xl border p-4 ${
              fase.numero === currentFase?.numero
                ? "border-accent bg-card"
                : "border-white/5 bg-card/40"
            }`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-medium">
                Fase {fase.numero} — {fase.nome}
              </span>
              <span className="text-xs text-foreground/50">
                semanas {fase.semana_inicio}–{fase.semana_fim}
              </span>
            </div>
            <p className="mt-1 text-sm text-foreground/70">{fase.descricao}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Plano semanal</h2>
          {currentFase && (
            <form action={regeneratePlanForPhase.bind(null, objective.id, currentFase.numero)}>
              <button className="text-sm text-accent hover:underline">
                Atualizar plano para a fase atual
              </button>
            </form>
          )}
        </div>

        <div className="grid gap-3">
          {DAY_NAMES.map((name, dayOfWeek) => {
            const plan = plansByDay.get(dayOfWeek);
            const staticNote =
              dayOfWeek === 0
                ? "Recuperação ativa"
                : dayOfWeek === 2
                  ? "Descanso ativo"
                  : dayOfWeek === 6
                    ? "Jogo (90 min)"
                    : null;

            return (
              <div key={dayOfWeek} className="rounded-xl bg-card/60 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">{name}</span>
                  {plan?.duracao_min && (
                    <span className="text-xs text-foreground/50">{plan.duracao_min} min</span>
                  )}
                </div>
                {plan ? (
                  <>
                    <p className="mt-1 text-sm text-accent">{plan.titulo}</p>
                    <ul className="mt-2 flex flex-col gap-1 text-sm text-foreground/70">
                      {plan.workout_plan_exercises
                        .sort((a, b) => a.ordem - b.ordem)
                        .map((pe) => (
                          <li key={pe.id}>
                            {pe.exercise_library.nome}
                            {pe.series && pe.repeticoes && (
                              <span className="text-foreground/40">
                                {" "}
                                — {pe.series}x{pe.repeticoes}
                              </span>
                            )}
                          </li>
                        ))}
                    </ul>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-foreground/50">{staticNote ?? "Sem treino programado"}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
