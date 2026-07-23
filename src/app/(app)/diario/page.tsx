import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type {
  Objective,
  DailyLog,
  DailyLogExercise,
  WorkoutPlanExercise,
  ExerciseLibraryItem,
} from "@/lib/types";
import { FOOD_TAGS } from "@/lib/types";
import { DAY_NAMES } from "@/lib/objective";
import { adjustWater, toggleExercise, updateDailyDetails } from "./actions";

type PlanWithExercises = {
  id: string;
  titulo: string;
  duracao_min: number | null;
  workout_plan_exercises: (WorkoutPlanExercise & { exercise_library: ExerciseLibraryItem })[];
};

function shiftDate(date: string, days: number) {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function DiarioPage({
  searchParams,
}: {
  searchParams: Promise<{ data?: string }>;
}) {
  const { data: dataParam } = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const date = dataParam ?? today;
  const dayOfWeek = new Date(`${date}T00:00:00`).getDay();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: objective } = await supabase
    .from("objectives")
    .select("*")
    .eq("status", "active")
    .maybeSingle<Objective>();

  const { data: plan } = objective
    ? await supabase
        .from("workout_plan")
        .select("id, titulo, duracao_min, workout_plan_exercises(*, exercise_library(*))")
        .eq("objective_id", objective.id)
        .eq("day_of_week", dayOfWeek)
        .maybeSingle<PlanWithExercises>()
    : { data: null };

  const { data: log } = await supabase
    .from("daily_log")
    .select("*")
    .eq("user_id", user!.id)
    .eq("data", date)
    .maybeSingle<DailyLog>();

  const { data: logExercises } = log
    ? await supabase
        .from("daily_log_exercises")
        .select("*")
        .eq("daily_log_id", log.id)
        .returns<DailyLogExercise[]>()
    : { data: [] };

  const doneMap = new Map((logExercises ?? []).map((le) => [le.workout_plan_exercise_id, le.concluido]));
  const aguaMl = log?.agua_ml ?? 0;

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-10">
      <div className="flex items-center justify-between">
        <Link href={`/diario?data=${shiftDate(date, -1)}`} className="text-sm text-foreground/60 hover:text-foreground">
          ← anterior
        </Link>
        <div className="text-center">
          <div className="font-medium">{DAY_NAMES[dayOfWeek]}</div>
          <div className="text-sm text-foreground/60">{date}</div>
        </div>
        {date < today ? (
          <Link href={`/diario?data=${shiftDate(date, 1)}`} className="text-sm text-foreground/60 hover:text-foreground">
            próximo →
          </Link>
        ) : (
          <span className="text-sm text-foreground/20">próximo →</span>
        )}
      </div>

      <section className="rounded-xl bg-card/60 p-5">
        <h2 className="mb-3 font-semibold">Água</h2>
        <div className="flex items-center gap-4">
          <form action={adjustWater.bind(null, date, -250)}>
            <button className="h-10 w-10 rounded-full bg-background text-lg ring-1 ring-white/10">
              −
            </button>
          </form>
          <div className="text-center">
            <div className="text-2xl font-semibold text-accent">{aguaMl} ml</div>
            <div className="text-xs text-foreground/50">~{Math.round(aguaMl / 250)} copos</div>
          </div>
          <form action={adjustWater.bind(null, date, 250)}>
            <button className="h-10 w-10 rounded-full bg-accent text-lg text-black">+</button>
          </form>
        </div>
      </section>

      <section className="rounded-xl bg-card/60 p-5">
        <h2 className="mb-3 font-semibold">Treino do dia</h2>
        {plan ? (
          <>
            <p className="mb-3 text-sm text-accent">
              {plan.titulo}
              {plan.duracao_min && <span className="text-foreground/50"> · {plan.duracao_min} min</span>}
            </p>
            <ul className="flex flex-col gap-2">
              {plan.workout_plan_exercises
                .sort((a, b) => a.ordem - b.ordem)
                .map((pe) => {
                  const done = doneMap.get(pe.id) ?? false;
                  return (
                    <li key={pe.id}>
                      <form action={toggleExercise.bind(null, date, pe.id, !done)}>
                        <button
                          type="submit"
                          className="flex w-full items-center gap-3 rounded-lg bg-background/40 px-3 py-2 text-left text-sm"
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded ${
                              done ? "bg-accent text-black" : "ring-1 ring-white/20"
                            }`}
                          >
                            {done ? "✓" : ""}
                          </span>
                          <span className={done ? "text-foreground/50 line-through" : ""}>
                            {pe.exercise_library.nome}
                            {pe.series && pe.repeticoes && (
                              <span className="text-foreground/40"> — {pe.series}x{pe.repeticoes}</span>
                            )}
                          </span>
                        </button>
                      </form>
                    </li>
                  );
                })}
            </ul>
          </>
        ) : (
          <p className="text-sm text-foreground/60">
            {dayOfWeek === 6
              ? "Jogo (90 min)."
              : dayOfWeek === 2 || dayOfWeek === 0
                ? "Dia de descanso / recuperação ativa."
                : "Nenhum treino programado para hoje."}
          </p>
        )}
      </section>

      <form action={updateDailyDetails} className="flex flex-col gap-5 rounded-xl bg-card/60 p-5">
        <input type="hidden" name="date" value={date} />

        <div>
          <h2 className="mb-3 font-semibold">Alimentação</h2>
          <div className="flex flex-wrap gap-2">
            {FOOD_TAGS.map((tag) => (
              <label
                key={tag}
                className="flex items-center gap-2 rounded-full bg-background/60 px-3 py-1.5 text-sm ring-1 ring-white/10 has-[:checked]:bg-accent has-[:checked]:text-black"
              >
                <input
                  type="checkbox"
                  name="alimentacao_tags"
                  value={tag}
                  defaultChecked={log?.alimentacao_tags?.includes(tag)}
                  className="sr-only"
                />
                {tag}
              </label>
            ))}
          </div>
        </div>

        <label className="flex max-w-xs flex-col gap-1 text-sm">
          Peso (kg) — opcional
          <input
            type="number"
            step="0.1"
            name="peso_kg"
            defaultValue={log?.peso_kg ?? ""}
            className="rounded-lg bg-background px-3 py-2 outline-none ring-1 ring-white/10 focus:ring-accent"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Observação
          <textarea
            name="nota"
            rows={3}
            defaultValue={log?.nota ?? ""}
            className="rounded-lg bg-background px-3 py-2 outline-none ring-1 ring-white/10 focus:ring-accent"
          />
        </label>

        <button type="submit" className="w-fit rounded-lg bg-accent px-5 py-2 font-medium text-black">
          Salvar
        </button>
      </form>
    </main>
  );
}
