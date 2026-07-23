"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

async function getOrCreateDailyLog(
  supabase: SupabaseServerClient,
  userId: string,
  data: string
) {
  const { data: existing } = await supabase
    .from("daily_log")
    .select("id, agua_ml")
    .eq("user_id", userId)
    .eq("data", data)
    .maybeSingle();

  if (existing) return existing;

  const { data: created } = await supabase
    .from("daily_log")
    .insert({ user_id: userId, data })
    .select("id, agua_ml")
    .single();

  return created!;
}

async function requireUser(supabase: SupabaseServerClient) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function adjustWater(date: string, deltaMl: number) {
  const supabase = await createClient();
  const user = await requireUser(supabase);
  if (!user) return;

  const log = await getOrCreateDailyLog(supabase, user.id, date);
  const next = Math.max(0, log.agua_ml + deltaMl);

  await supabase
    .from("daily_log")
    .update({ agua_ml: next, updated_at: new Date().toISOString() })
    .eq("id", log.id);

  revalidatePath("/diario");
}

export async function toggleExercise(
  date: string,
  workoutPlanExerciseId: string,
  nextValue: boolean
) {
  const supabase = await createClient();
  const user = await requireUser(supabase);
  if (!user) return;

  const log = await getOrCreateDailyLog(supabase, user.id, date);

  await supabase.from("daily_log_exercises").upsert(
    {
      daily_log_id: log.id,
      workout_plan_exercise_id: workoutPlanExerciseId,
      concluido: nextValue,
    },
    { onConflict: "daily_log_id,workout_plan_exercise_id" }
  );

  revalidatePath("/diario");
}

export async function updateDailyDetails(formData: FormData) {
  const supabase = await createClient();
  const user = await requireUser(supabase);
  if (!user) return;

  const date = String(formData.get("date"));
  const log = await getOrCreateDailyLog(supabase, user.id, date);

  const pesoRaw = formData.get("peso_kg");
  const peso_kg = pesoRaw && pesoRaw !== "" ? Number(pesoRaw) : null;
  const nota = String(formData.get("nota") ?? "") || null;
  const alimentacao_tags = formData.getAll("alimentacao_tags").map(String);

  await supabase
    .from("daily_log")
    .update({ peso_kg, nota, alimentacao_tags, updated_at: new Date().toISOString() })
    .eq("id", log.id);

  revalidatePath("/diario");
}
