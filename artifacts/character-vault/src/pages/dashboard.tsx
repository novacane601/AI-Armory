import { useListCharacters, useGetCharacterStats, useListProjects } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Search, Plus, Hammer, Music, Mic2, Video, BookOpen, FolderOpen, ArrowRight, User, ChevronRight, Crown } from "lucide-react";
import { CharacterImage } from "@/components/character-image";
import { ShieldLogo } from "@/components/logo";

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  music: Music,
  podcast: Mic2,
  youtube: Video,
  story: BookOpen,
  other: FolderOpen,
};

const CATEGORY_LABELS: Record<string, string> = {
  music: "Music",
  podcast: "Podcast",
  youtube: "YouTube",
  story: "Story",
  other: "Other",
};

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const { data: stats } = useGetCharacterStats();
  const { data: characters, isLoading } = useListCharacters({ search });
  const { data: projects } = useListProjects();

  const activeProjects = projects?.filter((p) => p.status === "active") ?? [];

  return (
    <div className="space-y-10 max-w-6xl mx-auto">

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          <ShieldLogo className="w-9 h-9 shrink-0" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your AI characters and content projects.</p>
          </div>
        </div>
        <Button asChild size="sm" className="forge-btn relative sm:hidden">
          <Link href="/characters/new">
            <Hammer className="forge-icon h-3.5 w-3.5 mr-1.5" />
            Forge Character
          </Link>
        </Button>
      </div>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-5 pb-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5">Total</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5">Active</p>
              <p className="text-3xl font-bold text-primary">{stats.active}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5">Archived</p>
              <p className="text-3xl font-bold text-muted-foreground">{stats.archived}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Projects */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Active Projects</h2>
          <Button asChild variant="ghost" size="sm" className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground px-2">
            <Link href="/projects">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        </div>

        {activeProjects.length === 0 ? (
          <div className="flex items-center justify-between p-4 border border-dashed rounded-lg border-border/60">
            <p className="text-sm text-muted-foreground">No active projects yet.</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/projects">
                <Plus className="mr-1.5 h-3.5 w-3.5" /> New Project
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeProjects.slice(0, 3).map((project) => {
              const Icon = CATEGORY_ICONS[project.category] ?? FolderOpen;
              const label = CATEGORY_LABELS[project.category] ?? "Other";
              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="hover:border-primary/40 hover:bg-card/80 transition-all cursor-pointer">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{project.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {label} · {project.characterCount} {project.characterCount === 1 ? "character" : "characters"}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
            {activeProjects.length > 3 && (
              <Link href="/projects">
                <Card className="hover:border-primary/40 transition-all cursor-pointer h-full">
                  <CardContent className="p-4 h-full flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    +{activeProjects.length - 3} more
                    <ArrowRight className="h-3.5 w-3.5" />
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Characters */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider shrink-0">Characters</h2>
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search characters..."
              className="pl-8 h-8 text-sm bg-secondary border-0 focus-visible:ring-1"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1, 2, 3].map((n) => (
              <Card key={n} className="animate-pulse">
                <CardContent className="p-4 flex gap-3">
                  <div className="w-14 h-14 rounded-lg bg-secondary shrink-0" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3 bg-secondary rounded w-2/3" />
                    <div className="h-2.5 bg-secondary rounded w-1/2" />
                    <div className="h-2.5 bg-secondary rounded w-4/5" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : characters?.length === 0 ? (
          <div className="text-center py-14 border border-dashed rounded-xl border-border/60">
            <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mx-auto mb-3">
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-sm">No characters found</h3>
            <p className="text-muted-foreground text-sm mt-1">
              {search ? "Try a different search term." : "Create your first character to get started."}
            </p>
            {!search && (
              <Button asChild className="mt-4" size="sm">
                <Link href="/characters/new">
                  <Plus className="mr-1.5 h-3.5 w-3.5" /> Create Character
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {characters?.map((char) => (
              <Link key={char.id} href={`/characters/${char.id}`}>
                <Card className="hover:border-primary/40 hover:bg-card/80 transition-all cursor-pointer group">
                  <CardContent className="p-4 flex gap-3 items-start">
                    {/* Avatar */}
                    <CharacterImage
                      src={char.profileImageUrl}
                      alt={char.name}
                      fallback={char.name}
                      className="w-14 h-14 rounded-lg shrink-0"
                      iconSize="md"
                    />

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors truncate">{char.name}</p>
                          {char.isFounder && (
                            <Badge className="text-[10px] px-1.5 py-0 h-4 shrink-0 gap-1 bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/15">
                              <Crown className="h-2.5 w-2.5" />
                              Founder
                            </Badge>
                          )}
                        </div>
                        <Badge
                          variant={char.status === "active" ? "default" : "secondary"}
                          className="text-[10px] px-1.5 py-0 h-4 shrink-0"
                        >
                          {char.status}
                        </Badge>
                      </div>
                      {(char.age || char.gender) && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {[char.age ? `Age ${char.age}` : null, char.gender].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                        {char.physicalAppearance || "No appearance defined yet."}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
