import Link from "next/link";
import { signOut } from "./actions";

const NAV_ITEMS = [
  { href: "/perfil", label: "Perfil" },
  { href: "/objetivos", label: "Objetivos" },
  { href: "/diario", label: "Diário" },
  { href: "/evolucao", label: "Evolução" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <Link href="/diario" className="text-sm font-semibold tracking-wide">
          <span className="text-accent">●</span> Personal de Treino
        </Link>
        <nav className="flex items-center gap-5 text-sm text-foreground/70">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-foreground">
              {item.label}
            </Link>
          ))}
          <form action={signOut}>
            <button type="submit" className="hover:text-foreground">
              Sair
            </button>
          </form>
        </nav>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
