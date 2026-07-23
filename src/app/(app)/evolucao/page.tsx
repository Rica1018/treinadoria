import { createClient } from "@/lib/supabase/server";
import type { Objective, DailyLog, DailyLogExercise, Profile } from "@/lib/types";
import { computeStreak, lastNDates } from "@/lib/evolution";
import { ProgressRing } from "@/components/ProgressRing";
import { WeightBarChart } from "@/components/WeightBarChart";

const HYDRATION_TARGET_ML = 2500;

type PlanDay = { id: string; day_of_week: number; workout_plan_exercises: { id: string }[] };

function adherenceInWindow(
  n: number,
  plansByDay: Map<number, PlanDay>,
  logsByDate: Map<string, DailyLog>,
  completedByLogId: Map<string, Set<string>>
) {
  let trainingDays = 0;
  let adherentDays = 0;

  for (const date of lastNDates(n)) {
    const dayOfWeek = new Date(`${date}T00:00:00`).getDay();
    const plan = plansByDay.get(dayOfWeek);
    if (!plan || plan.workout_plan_exercises.length === 0) continue;

    trainingDays++;
    const log = logsByDate.get(date);
    const completed = log ? completedByLogId.get(log.id) : undefined;
    const allDone = !!completed && plan.workout_plan_exercises.every((pe) => completed.has(pe.id));
    if (allDone) adherentDays++;
  }

  return trainingDays === 0 ? null : adherentDays / trainingDays;
}

export default async function EvolucaoPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: logs } = await supabase
    .from("daily_log")
    .select("*")
    .eq("user_id", user!.id)
    .order("data", { ascending: false })
    .returns<DailyLog[]>();

  const { data: profileHistory } = await supabase
    .from("profile")
    .select("recorded_at, peso_kg")
    .eq("user_id", user!.id)
    .not("peso_kg", "is", null)
    .returns<Pick<Profile, "recorded_at" | "peso_kg">[]>();

  const { data: objective } = await supabase
    .from("objectives")
    .select("*")
    .eq("status", "active")
    .maybeSingle<Objective>();

  const { data: plans } = objective
    ? await supabase
        .from("workout_plan")
        .select("id, day_of_week, workout_plan_exercises(id)")
        .eq("objective_id", objective.id)
        .returns<PlanDay[]>()
    : { data: [] };

  const plansByDay = new Map((plans ?? []).map((p) => [p.day_of_week, p]));
  const logsByDate = new Map((logs ?? []).map((l) => [l.data, l]));
  const loggedDates = new Set((logs ?? []).map((l) => l.data));

  const last14LogIds = (logs ?? [])
    .filter((l) => lastNDates(14).includes(l.data))
    .map((l) => l.id);

  const { data: logExercises } = last14LogIds.length
    ? await supabase
        .from("daily_log_exercises")
        .select("*")
        .in("daily_log_id", last14LogIds)
        .eq("concluido", true)
        .returns<DailyLogExercise[]>()
    : { data: [] };

  const completedByLogId = new Map<string, Set<string>>();
  for (const le of logExercises ?? []) {
    const set = completedByLogId.get(le.daily_log_id) ?? new Set<string>();
    set.add(le.workout_plan_exercise_id);
    completedByLogId.set(le.daily_log_id, set);
  }

  const streak = computeStreak(loggedDates);
  const adherence7 = adherenceInWindow(7, plansByDay, logsByDate, completedByLogId);
  const adherence14 = adherenceInWindow(14, plansByDay, logsByDate, completedByLogId);

  const last7Dates = new Set(lastNDates(7));
  const last7Logs = (logs ?? []).filter((l) => last7Dates.has(l.data));
  const hydrationAvg = last7Logs.length
    ? last7Logs.reduce((sum, l) => sum + l.agua_ml, 0) / last7Logs.length
    : 0;

  const weightPoints = new Map<string, number>();
  for (const p of profileHistory ?? []) {
    if (p.peso_kg != null) weightPoints.set(p.recorded_at, p.peso_kg);
  }
  for (const l of logs ?? []) {
    if (l.peso_kg != null) weightPoints.set(l.data, l.peso_kg);
  }
  const weightSeries = [...weightPoints.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([date, peso]) => ({ date, peso }));

  const recentLogs = (logs ?? []).slice(0, 14);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <section className="flex flex-wrap items-center justify-around gap-6 rounded-xl bg-card/60 p-6">
        <div className="flex flex-col items-center gap-1">
          <span className="text-3xl font-semibold text-accent">{streak}</span>
          <span className="text-sm text-foreground/60">dias seguidos</span>
        </div>
        <ProgressRing
          value={adherence7 ?? 0}
          label="Aderência"
          sublabel={adherence7 === null ? "sem treinos programados (7d)" : "últimos 7 dias"}
        />
        <ProgressRing
          value={adherence14 ?? 0}
          label="Aderência"
          sublabel={adherence14 === null ? "sem treinos programados (14d)" : "últimos 14 dias"}
        />
        <ProgressRing
          value={hydrationAvg / HYDRATION_TARGET_ML}
          label="Hidratação"
          sublabel={`média 7d — ${Math.round(hydrationAvg)} ml/dia`}
        />
      </section>

      <section className="rounded-xl bg-card/60 p-6">
        <h2 className="mb-4 font-semibold">Tendência de peso</h2>
        <WeightBarChart data={weightSeries} />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Histórico recente</h2>
        {recentLogs.length === 0 ? (
          <p className="text-sm text-foreground/60">Nenhum registro ainda.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-card/60">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-foreground/60">
                <tr>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Água</th>
                  <th className="px-4 py-3">Peso</th>
                  <th className="px-4 py-3">Alimentação</th>
                  <th className="px-4 py-3">Nota</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.map((log) => (
                  <tr key={log.id} className="border-t border-white/5">
                    <td className="px-4 py-3">{log.data}</td>
                    <td className="px-4 py-3">{log.agua_ml} ml</td>
                    <td className="px-4 py-3">{log.peso_kg ?? "—"}</td>
                    <td className="px-4 py-3">{log.alimentacao_tags.join(", ") || "—"}</td>
                    <td className="max-w-[200px] truncate px-4 py-3">{log.nota ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
