import { useState } from "react";
import { useParams, Link } from "wouter";
import {
  useGetProject,
  useListCharacters,
  useAddCharacterToProject,
  useRemoveCharacterFromProject,
  getGetProjectQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Plus,
  UserMinus,
  Music,
  Mic2,
  Video,
  BookOpen,
  FolderOpen,
  Users,
  Calendar,
} from "lucide-react";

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

const CATEGORY_LABELS: Record<string, string> = {
  music: "Music",
  podcast: "Podcast",
  youtube: "YouTube",
  story: "Story",
  other: "Other",
};

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);
  const queryClient = useQueryClient();

  const { data: project, isLoading } = useGetProject(projectId);
  const { data: allCharacters } = useListCharacters({});
  const addMutation = useAddCharacterToProject();
  const removeMutation = useRemoveCharacterFromProject();

  const [addOpen, setAddOpen] = useState(false);

  function handleAdd(characterId: number) {
    addMutation.mutate(
      { id: projectId, data: { characterId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
          setAddOpen(false);
        },
      }
    );
  }

  function handleRemove(characterId: number) {
    removeMutation.mutate(
      { id: projectId, characterId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Loading project…
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-muted-foreground">Project not found.</p>
        <Link href="/projects">
          <Button variant="outline">Back to Projects</Button>
        </Link>
      </div>
    );
  }

  const Icon = CATEGORY_ICONS[project.category] ?? FolderOpen;
  const color = CATEGORY_COLORS[project.category] ?? "text-muted-foreground";
  const assignedIds = new Set(project.characters.map((c) => c.id));
  const unassigned = (allCharacters ?? []).filter((c) => !assignedIds.has(c.id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link href="/projects">
          <Button variant="ghost" size="sm" className="gap-2 mt-1 shrink-0">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Projects</span>
          </Button>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight break-words min-w-0">
              {project.name}
            </h1>
            <Badge
              variant={project.status === "active" ? "default" : "secondary"}
              className="text-xs shrink-0"
            >
              {project.status}
            </Badge>
          </div>

          {project.description && (
            <p className="text-muted-foreground text-sm mt-2 max-w-xl">{project.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              {project.characters.length}{" "}
              {project.characters.length === 1 ? "character" : "characters"}
            </span>
            <span className="flex items-center gap-1.5">
              <Icon className={`h-4 w-4 ${color}`} />
              {CATEGORY_LABELS[project.category] ?? "Other"}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              Created {new Date(project.createdAt).toLocaleDateString()}
            </span>
          </div>

          <div className="mt-3">
            <Button size="sm" className="gap-2" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Character
            </Button>
          </div>
        </div>
      </div>

      {/* Characters grid */}
      {project.characters.length === 0 ? (
        <div className="text-center py-16 border border-dashed rounded-lg">
          <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No characters assigned</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Add characters to this project to get started.
          </p>
          <Button className="mt-4" variant="outline" onClick={() => setAddOpen(true)}>
            Add Character
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {project.characters.map((char) => (
            <Card key={char.id} className="overflow-hidden flex flex-col hover:border-primary/50 transition-all">
              <div className="aspect-square relative bg-muted flex items-center justify-center">
                {char.profileImageUrl ? (
                  <img
                    src={char.profileImageUrl}
                    alt={char.name}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="text-4xl font-bold text-muted-foreground/30">
                    {char.name[0]}
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <Badge variant={char.status === "active" ? "default" : "secondary"}>
                    {char.status}
                  </Badge>
                </div>
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{char.name}</CardTitle>
                {(char.age || char.gender) && (
                  <p className="text-xs text-muted-foreground">
                    {[char.age, char.gender].filter(Boolean).join(" · ")}
                  </p>
                )}
              </CardHeader>
              <CardFooter className="mt-auto gap-2 pt-3 border-t border-border/50">
                <Link href={`/characters/${char.id}`} className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">
                    View Profile
                  </Button>
                </Link>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="px-2 text-muted-foreground hover:text-destructive">
                      <UserMinus className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Remove {char.name}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This removes {char.name} from this project. The character won't be deleted.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleRemove(char.id)}>
                        Remove
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Add character dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Character to Project</DialogTitle>
          </DialogHeader>
          {unassigned.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4 text-center">
              All characters are already in this project.
            </p>
          ) : (
            <Command className="border rounded-md">
              <CommandInput placeholder="Search characters…" />
              <CommandList>
                <CommandEmpty>No characters found.</CommandEmpty>
                <CommandGroup>
                  {unassigned.map((char) => (
                    <CommandItem
                      key={char.id}
                      value={char.name}
                      onSelect={() => handleAdd(char.id)}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        {char.profileImageUrl ? (
                          <img
                            src={char.profileImageUrl}
                            alt={char.name}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">
                            {char.name[0]}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium">{char.name}</p>
                          {char.gender && (
                            <p className="text-xs text-muted-foreground">{char.gender}</p>
                          )}
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
