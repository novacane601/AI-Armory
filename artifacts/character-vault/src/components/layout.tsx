import { Link, useLocation } from "wouter";
import { Castle, ScrollText, Wand2, Settings as SettingsIcon, Hammer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShieldLogo } from "@/components/logo";

type NavItem = {
  href: string;
  label: string;
  icon: React.ElementType;
  exact?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: Castle, exact: true },
  { href: "/projects", label: "Projects", icon: ScrollText },
  { href: "/healer", label: "Healer", icon: Wand2 },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground dark">
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between gap-4">
          {/* Armory crest */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <ShieldLogo className="w-7 h-7" />
            <span className="font-semibold text-foreground text-[15px] tracking-tight">AI Armory</span>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-0.5 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
              const active = exact ? location === href : location.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`group shrink-0 whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? "text-foreground bg-secondary ring-1 ring-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "nav-icon-active" : "text-muted-foreground group-hover:text-foreground"
                    }`}
                  />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Forge CTA — hidden on mobile to avoid duplicating the in-page button */}
          <Button asChild size="sm" className="hidden sm:inline-flex sm:shrink-0">
            <Link href="/characters/new">
              <Hammer className="h-3.5 w-3.5 mr-1.5" />
              Forge Character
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
