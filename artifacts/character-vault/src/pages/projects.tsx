import { useState } from "react";
import { Link } from "wouter";
import {
  useListProjects,
  useCreateProject,
  useDeleteProject,
  useUpdateProject,
  getListProjectsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Plus, FolderOpen, Users, Music, Mic2, Video, BookOpen, MoreHorizontal, Trash2, Edit, Archive } from "lucide-react";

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

interface ProjectFormState {
  name: string;
  description: string;
  category: string;
  status: string;
}

const DEFAULT_FORM: ProjectFormState = {
  name: "",
  description: "",
  category: "other",
  status: "active",
};

export default function Projects() {
  const queryClient = useQueryClient();
  const { data: projects, isLoading } = useListProjects();
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();
  const deleteMutation = useDeleteProject();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProjectFormState>(DEFAULT_FORM);

  function openCreate() {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setDialogOpen(true);
  }

  function openEdit(project: NonNullable<typeof projects>[number]) {
    setEditingId(project.id);
    setForm({
      name: project.name,
      description: project.description ?? "",
      category: project.category,
      status: project.status,
    });
    setDialogOpen(true);
  }

  function handleSave() {
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      category: form.category as "music" | "podcast" | "youtube" | "story" | "other",
      status: form.status as "active" | "archived",
    };

    if (editingId !== null) {
      updateMutation.mutate(
        { id: editingId, data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
            setDialogOpen(false);
          },
        }
      );
    } else {
      createMutation.mutate(
        { data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
            setDialogOpen(false);
          },
        }
      );
    }
  }

  function handleDelete(id: number) {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
        },
      }
    );
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-1">
            Organize characters across music, podcasts, videos, and stories.
          </p>
        </div>
        <Button onClick={openCreate} className="font-bold shrink-0">
          <Plus className="mr-2 h-4 w-4" /> New Project
        </Button>
      </div>

      {/* Project grid */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading projects…</div>
      ) : !projects?.length ? (
        <div className="text-center py-16 border border-dashed rounded-lg">
          <FolderOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No projects yet</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Create a project to start organizing your characters.
          </p>
          <Button className="mt-4" variant="outline" onClick={openCreate}>
            Create Project
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => {
            const Icon = CATEGORY_ICONS[project.category] ?? FolderOpen;
            const color = CATEGORY_COLORS[project.category] ?? "text-muted-foreground";
            return (
              <Card
                key={project.id}
                className="flex flex-col transition-all hover:border-primary/50 group"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className={`h-5 w-5 ${color}`} />
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-base leading-tight truncate">
                          {project.name}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {CATEGORY_LABELS[project.category] ?? "Other"}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={project.status === "active" ? "default" : "secondary"}
                      className="text-xs shrink-0"
                    >
                      {project.status}
                    </Badge>
                  </div>
                  {project.description && (
                    <CardDescription className="line-clamp-2 mt-2 text-sm">
                      {project.description}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="pb-3 pt-0">
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>
                      {project.characterCount}{" "}
                      {project.characterCount === 1 ? "character" : "characters"}
                    </span>
                  </div>
                </CardContent>

                <CardFooter className="mt-auto pt-3 border-t border-border/50 flex gap-2">
                  <Link href={`/projects/${project.id}`} className="flex-1">
                    <Button variant="secondary" className="w-full" size="sm">
                      View Project
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    className="px-2"
                    onClick={() => openEdit(project)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="px-2 text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete "{project.name}"?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will delete the project. Characters will not be deleted.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          onClick={() => handleDelete(project.id)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Project" : "New Project"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="proj-name">Project Name *</Label>
              <Input
                id="proj-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Season 2 Album"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="proj-desc">Description</Label>
              <Textarea
                id="proj-desc"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="What is this project about?"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="music">Music</SelectItem>
                    <SelectItem value="podcast">Podcast</SelectItem>
                    <SelectItem value="youtube">YouTube</SelectItem>
                    <SelectItem value="story">Story</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!form.name.trim() || isSaving}>
              {isSaving ? "Saving…" : editingId ? "Save Changes" : "Create Project"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
