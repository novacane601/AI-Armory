import { Link, useLocation } from "wouter";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground dark">
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary font-bold text-xl tracking-tight">
            <span>AI Armory</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link 
              href="/" 
              className={`text-sm font-medium transition-colors hover:text-primary ${location === '/' ? 'text-primary' : 'text-muted-foreground'}`}
            >
              Dashboard
            </Link>
            <Link 
              href="/projects" 
              className={`text-sm font-medium transition-colors hover:text-primary ${location.startsWith('/projects') ? 'text-primary' : 'text-muted-foreground'}`}
            >
              Projects
            </Link>
            <Link 
              href="/characters/new" 
              className={`text-sm font-medium transition-colors hover:text-primary ${location === '/characters/new' ? 'text-primary' : 'text-muted-foreground'}`}
            >
              New Character
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
