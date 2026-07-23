"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const FIELDS = [
  "altura_cm",
  "peso_kg",
  "peito_cm",
  "cintura_cm",
  "quadril_cm",
  "braco_cm",
  "coxa_cm",
  "panturrilha_cm",
] as const;

export async function saveProfileEntry(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const recorded_at = String(formData.get("recorded_at"));
  const values: Record<string, number | null> = {};
  for (const field of FIELDS) {
    const raw = formData.get(field);
    values[field] = raw && raw !== "" ? Number(raw) : null;
  }

  await supabase
    .from("profile")
    .upsert(
      { user_id: user.id, recorded_at, ...values },
      { onConflict: "user_id,recorded_at" }
    );

  revalidatePath("/perfil");
}
