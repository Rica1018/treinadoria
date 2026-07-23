"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { DAY_FOCUS, DEFAULT_FASES } from "@/lib/objective";
import type { ExerciseLibraryItem } from "@/lib/types";

const SAFETY_TAGS = ["seguro_joelho", "seguro_virilha"];

async function generateWorkoutPlan(
  supabase: Awaited<ReturnType<typeof createClient>>,
  objectiveId: string,
  fase: number
) {
  for (const [dayOfWeek, focus] of Object.entries(DAY_FOCUS)) {
    const { data: candidates } = await supabase
      .from("exercise_library")
      .select("*")
      .lte("fase_minima", fase)
      .in("grupo_muscular", focus.gruposMusculares)
      .returns<ExerciseLibraryItem[]>();

    if (!candidates?.length) continue;

    const ranked = [...candidates].sort((a, b) => {
      const scoreA = SAFETY_TAGS.filter((t) => a.tags_restricao.includes(t)).length;
      const scoreB = SAFETY_TAGS.filter((t) => b.tags_restricao.includes(t)).length;
      return scoreB - scoreA;
    });
    const chosen = ranked.slice(0, 4);

    const { data: plan } = await supabase
      .from("workout_plan")
      .insert({
        objective_id: objectiveId,
        day_of_week: Number(dayOfWeek),
        titulo: focus.titulo,
        fase,
        duracao_min: focus.duracaoMin,
        status: "draft",
      })
      .select()
      .single();

    if (!plan) continue;

    await supabase.from("workout_plan_exercises").insert(
      chosen.map((exercise, index) => ({
        workout_plan_id: plan.id,
        exercise_id: exercise.id,
        ordem: index,
        series: 3,
        repeticoes: "10-12",
      }))
    );
  }
}

export async function createDefaultObjective() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const dataInicio = new Date().toISOString().slice(0, 10);
  const dataFim = new Date(Date.now() + 84 * 86_400_000).toISOString().slice(0, 10);

  const { data: objective, error } = await supabase
    .from("objectives")
    .insert({
      user_id: user.id,
      nome: "Volta ao Campo",
      data_inicio: dataInicio,
      data_fim: dataFim,
      status: "active",
      metas:
        "Recuperar explosão de arranque, decisão rápida no 1x1, resistência a sprints repetidos; reduzir risco de reincidência no joelho/virilha.",
      fases: DEFAULT_FASES,
    })
    .select()
    .single();

  if (error || !objective) return;

  await generateWorkoutPlan(supabase, objective.id, 1);
  revalidatePath("/objetivos");
  revalidatePath("/diario");
}

export async function regeneratePlanForPhase(objectiveId: string, fase: number) {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("workout_plan")
    .select("id")
    .eq("objective_id", objectiveId);

  if (existing?.length) {
    await supabase
      .from("workout_plan")
      .delete()
      .in(
        "id",
        existing.map((p) => p.id)
      );
  }

  await generateWorkoutPlan(supabase, objectiveId, fase);
  revalidatePath("/objetivos");
  revalidatePath("/diario");
}
