import { Link, useLocation } from "wouter";
import { Shield, Plus, LayoutDashboard, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navLink = (href: string, label: string, exact = false) => {
    const active = exact ? location === href : location.startsWith(href);
    return (
      <Link
        href={href}
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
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
        <div className="container mx-auto px-4 py-2 sm:py-0 sm:h-14 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-2">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <Shield className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-foreground text-[15px] tracking-tight">AI Armory</span>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-0.5">
            {navLink("/", "Dashboard", true)}
            {navLink("/projects", "Projects")}
          </nav>

          {/* Actions */}
          <Button asChild size="sm" className="order-last sm:order-none basis-full sm:basis-auto w-full sm:w-auto justify-center sm:shrink-0">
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
