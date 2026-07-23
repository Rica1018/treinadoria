import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { saveProfileEntry } from "./actions";

const FIELDS: { key: keyof Profile; label: string; meta?: string }[] = [
  { key: "altura_cm", label: "Altura (cm)" },
  { key: "peso_kg", label: "Peso (kg)", meta: "meta 68–70" },
  { key: "peito_cm", label: "Peito/tórax (cm)" },
  { key: "cintura_cm", label: "Cintura (cm)", meta: "meta < 0.90 cintura/quadril" },
  { key: "quadril_cm", label: "Quadril (cm)" },
  { key: "braco_cm", label: "Braço (cm)", meta: "meta 32–34" },
  { key: "coxa_cm", label: "Coxa (cm)", meta: "manter" },
  { key: "panturrilha_cm", label: "Panturrilha (cm)", meta: "manter" },
];

export default async function PerfilPage() {
  const supabase = await createClient();
  const { data: history } = await supabase
    .from("profile")
    .select("*")
    .order("recorded_at", { ascending: false })
    .returns<Profile[]>();

  const latest = history?.[0];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <div className="rounded-xl bg-card/60 p-4 text-sm text-foreground/80">
        Fraqueza relatada no joelho esquerdo e mobilidade da virilha — avaliação com
        fisioterapeuta esportivo antes de qualquer progressão pesada de trabalho
        explosivo/pliométrico.
      </div>

      <section>
        <h1 className="mb-4 text-xl font-semibold">Registrar medidas</h1>
        <form action={saveProfileEntry} className="flex flex-col gap-4">
          <label className="flex max-w-xs flex-col gap-1 text-sm">
            Data
            <input
              type="date"
              name="recorded_at"
              defaultValue={latest?.recorded_at ?? today}
              max={today}
              className="rounded-lg bg-card px-3 py-2 outline-none ring-1 ring-white/10 focus:ring-accent"
            />
          </label>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {FIELDS.map((field) => (
              <label key={field.key} className="flex flex-col gap-1 text-sm">
                {field.label}
                <input
                  type="number"
                  step="0.1"
                  name={field.key}
                  defaultValue={latest?.[field.key] ?? ""}
                  className="rounded-lg bg-card px-3 py-2 outline-none ring-1 ring-white/10 focus:ring-accent"
                />
                {field.meta && (
                  <span className="text-xs text-foreground/50">{field.meta}</span>
                )}
              </label>
            ))}
          </div>

          <button
            type="submit"
            className="w-fit rounded-lg bg-accent px-5 py-2 font-medium text-black"
          >
            Salvar
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Histórico</h2>
        {!history?.length ? (
          <p className="text-sm text-foreground/60">Nenhum registro ainda.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-card/60">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-left text-foreground/60">
                <tr>
                  <th className="px-4 py-3">Data</th>
                  {FIELDS.map((f) => (
                    <th key={f.key} className="px-4 py-3">
                      {f.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((row) => (
                  <tr key={row.id} className="border-t border-white/5">
                    <td className="px-4 py-3">{row.recorded_at}</td>
                    {FIELDS.map((f) => (
                      <td key={f.key} className="px-4 py-3">
                        {row[f.key] ?? "—"}
                      </td>
                    ))}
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
