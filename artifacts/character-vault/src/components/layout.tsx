import { Link, useLocation } from "wouter";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShieldLogo } from "@/components/logo";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navLink = (href: string, label: string, exact = false) => {
    const active = exact ? location === href : location.startsWith(href);
    return (
      <Link
        href={href}
        className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
          active
            ? "text-foreground bg-secondary"
            : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground dark">
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <ShieldLogo className="w-7 h-7" />
            <span className="font-semibold text-foreground text-[15px] tracking-tight">AI Armory</span>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-0.5 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navLink("/", "Dashboard", true)}
            {navLink("/projects", "Projects")}
            {navLink("/healer", "The Healer")}
            {navLink("/settings", "Settings")}
          </nav>

          {/* Actions — hidden on mobile to avoid duplicating the in-page button */}
          <Button asChild size="sm" className="hidden sm:inline-flex sm:shrink-0">
            <Link href="/characters/new">
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              New Character
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
