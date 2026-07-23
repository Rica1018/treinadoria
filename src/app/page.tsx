export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="text-sm uppercase tracking-widest text-accent">Personal de Treino</span>
      <h1 className="max-w-md text-3xl font-semibold text-foreground">
        Base do projeto no ar.
      </h1>
      <p className="max-w-sm text-foreground/70">
        Próximos módulos: Perfil, Objetivos, Diário e Evolução — veja{" "}
        <code className="text-accent">BRIEFING.md</code> para o escopo completo.
      </p>
    </main>
  );
}
