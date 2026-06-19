import { useListCharacters, useGetCharacterStats, useListProjects } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Search, Plus, Music, Mic2, Video, BookOpen, FolderOpen, Users, ArrowRight } from "lucide-react";

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  music: Music,
  podcast: Mic2,
  youtube: Video,
  story: BookOpen,
  other: FolderOpen,
};

const CATEGORY_COLORS: Record<string, string> = {
  music: "text-pink-400",
  podcast: "text-purple-400",
  youtube: "text-red-400",
  story: "text-amber-400",
  other: "text-muted-foreground",
};

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const { data: stats } = useGetCharacterStats();
  const { data: characters, isLoading } = useListCharacters({ search });
  const { data: projects } = useListProjects();

  const activeProjects = projects?.filter((p) => p.status === "active") ?? [];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">AI Armory</h1>
          <p className="text-muted-foreground mt-2">Build, manage, and maintain consistent AI characters across music, video, voice, storytelling, and social media.</p>
        </div>
        <Link href="/characters/new">
          <Button className="font-bold shrink-0">
            <Plus className="mr-2 h-4 w-4" /> New Character
          </Button>
        </Link>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Characters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats.active}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Archived</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.archived}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Projects section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Active Projects</h2>
          <Link href="/projects">
            <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground hover:text-primary">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        {activeProjects.length === 0 ? (
          <div className="flex items-center justify-between p-4 border border-dashed rounded-lg">
            <p className="text-muted-foreground text-sm">No active projects yet.</p>
            <Link href="/projects">
              <Button variant="outline" size="sm">
                <Plus className="mr-1.5 h-3.5 w-3.5" /> New Project
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeProjects.slice(0, 3).map((project) => {
              const Icon = CATEGORY_ICONS[project.category] ?? FolderOpen;
              const color = CATEGORY_COLORS[project.category] ?? "text-muted-foreground";
              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="hover:border-primary/50 transition-all cursor-pointer h-full">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                          <Icon className={`h-4 w-4 ${color}`} />
                        </div>
                        <div className="min-w-0">
                          <CardTitle className="text-sm truncate">{project.name}</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        {project.characterCount} {project.characterCount === 1 ? "character" : "characters"}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
            {activeProjects.length > 3 && (
              <Link href="/projects">
                <Card className="hover:border-primary/50 transition-all cursor-pointer h-full flex items-center justify-center border-dashed">
                  <CardContent className="py-6 text-center">
                    <p className="text-sm text-muted-foreground">
                      +{activeProjects.length - 3} more project{activeProjects.length - 3 !== 1 ? "s" : ""}
                    </p>
                    <p className="text-xs text-primary mt-1">View all →</p>
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Characters section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">Characters</h2>
        <div className="flex items-center space-x-2">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search characters..."
              className="pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading characters...</div>
        ) : characters?.length === 0 ? (
          <div className="text-center py-12 border border-dashed rounded-lg">
            <h3 className="text-lg font-medium">No characters found</h3>
            <p className="text-muted-foreground mt-1">Get started by creating your first character.</p>
            <Link href="/characters/new">
              <Button className="mt-4" variant="outline">Create Character</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {characters?.map(char => (
              <Card key={char.id} className="overflow-hidden flex flex-col transition-all hover:border-primary/50">
                <div className="aspect-square relative bg-muted flex items-center justify-center">
                  {char.profileImageUrl ? (
                    <img src={char.profileImageUrl} alt={char.name} className="object-cover w-full h-full" />
                  ) : (
                    <div className="text-4xl font-bold text-muted-foreground/30">{char.name[0]}</div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant={char.status === "active" ? "default" : "secondary"}>
                      {char.status}
                    </Badge>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">{char.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {char.physicalAppearance || "No appearance defined."}
                  </CardDescription>
                </CardHeader>
                <CardFooter className="mt-auto">
                  <Link href={`/characters/${char.id}`} className="w-full">
                    <Button variant="secondary" className="w-full">View Profile</Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
