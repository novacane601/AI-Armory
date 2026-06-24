import { Layout } from "@/components/layout";
import { 
  useListGoals, 
  useCreateGoal, 
  useUpdateGoal, 
  useDeleteGoal,
  getListGoalsQueryKey,
  getGetDashboardSummaryQueryKey
} from "@workspace/api-client-react";
import { Plus, Trash2, X, Target, Edit2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";

export default function Goals() {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editProgress, setEditProgress] = useState<number>(0);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: goals, isLoading } = useListGoals({
    query: { queryKey: getListGoalsQueryKey() }
  });

  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    createGoal.mutate({ data: { title: newTitle.trim(), description: newDesc.trim() || undefined } }, {
      onSuccess: () => {
        setNewTitle("");
        setNewDesc("");
        setIsAdding(false);
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to add goal", variant: "destructive" });
      }
    });
  };

  const handleUpdateProgress = (id: number) => {
    if (editProgress < 0 || editProgress > 100) return;
    
    updateGoal.mutate({ 
      id, 
      data: { 
        progress: editProgress,
        status: editProgress === 100 ? "completed" : "active"
      } 
    }, {
      onSuccess: () => {
        setEditingId(null);
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  const handleDelete = (id: number) => {
    if(!confirm("Delete this goal?")) return;
    deleteGoal.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  const activeGoals = goals?.filter(g => g.status === "active") || [];
  const completedGoals = goals?.filter(g => g.status === "completed") || [];

  return (
    <Layout>
      <div className="p-6 pt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out flex-1 flex flex-col bg-background">
        <header className="space-y-2">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl text-foreground font-serif">Goals</h1>
            <Button 
              size="icon" 
              className="rounded-full h-10 w-10 bg-orange-500 hover:bg-orange-600 shadow-sm text-white"
              onClick={() => setIsAdding(true)}
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-muted-foreground">Keep your eyes on the horizon.</p>
        </header>

        {isAdding && (
          <div className="bg-white p-5 rounded-2xl border border-border shadow-md animate-in zoom-in-95 duration-200">
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Goal</label>
                <Input
                  autoFocus
                  placeholder="e.g. Save $500 for deposit"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="rounded-xl bg-background"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Why it matters (optional)</label>
                <Textarea
                  placeholder="Add some details..."
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="rounded-xl bg-background resize-none h-20"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => setIsAdding(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={!newTitle.trim() || createGoal.isPending}
                  className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white"
                >
                  Set Goal
                </Button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-6 flex-1">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-8 pb-8">
              
              {activeGoals.length === 0 && completedGoals.length === 0 && !isAdding ? (
                 <div className="text-center py-16 space-y-3">
                  <div className="bg-orange-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-orange-500">
                    <Target className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-medium text-foreground">Set your first goal</h3>
                  <p className="text-muted-foreground max-w-[250px] mx-auto">
                    Big or small, setting a goal gives you a direction to move toward.
                  </p>
                  <Button 
                    className="mt-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white"
                    onClick={() => setIsAdding(true)}
                  >
                    Set a Goal
                  </Button>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {activeGoals.map(goal => (
                      <Card key={goal.id} className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-white overflow-hidden">
                        <CardContent className="p-5 space-y-4">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <h3 className="font-semibold text-lg leading-tight">{goal.title}</h3>
                              {goal.description && (
                                <p className="text-muted-foreground text-sm line-clamp-2">{goal.description}</p>
                              )}
                            </div>
                            <div className="flex gap-1 ml-2">
                              <button 
                                onClick={() => {
                                  setEditingId(editingId === goal.id ? null : goal.id);
                                  setEditProgress(goal.progress);
                                }}
                                className="text-muted-foreground p-2 hover:bg-secondary rounded-lg transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDelete(goal.id)}
                                className="text-muted-foreground p-2 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {editingId === goal.id ? (
                            <div className="space-y-3 bg-secondary/30 p-3 rounded-xl">
                              <div className="flex justify-between text-sm font-medium">
                                <span>Update Progress</span>
                                <span className="text-orange-600">{editProgress}%</span>
                              </div>
                              <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                step="5"
                                value={editProgress}
                                onChange={(e) => setEditProgress(parseInt(e.target.value, 10))}
                                className="w-full accent-orange-500"
                              />
                              <div className="flex justify-end gap-2 mt-2">
                                <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                                <Button 
                                  size="sm" 
                                  className="bg-orange-500 hover:bg-orange-600 text-white"
                                  onClick={() => handleUpdateProgress(goal.id)}
                                  disabled={updateGoal.isPending}
                                >
                                  Save
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Progress</span>
                                <span className="font-medium text-orange-600">{goal.progress}%</span>
                              </div>
                              <Progress value={goal.progress} className="h-2.5 bg-orange-100 [&>div]:bg-orange-500" />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {completedGoals.length > 0 && (
                    <div className="space-y-4 pt-4">
                      <h3 className="text-sm font-medium text-muted-foreground pl-2 uppercase tracking-wider">Completed</h3>
                      {completedGoals.map(goal => (
                        <Card key={goal.id} className="rounded-2xl border border-border bg-transparent opacity-70">
                          <CardContent className="p-5 flex justify-between items-center">
                            <div className="space-y-1">
                              <h3 className="font-medium text-muted-foreground line-through">{goal.title}</h3>
                              <p className="text-xs text-muted-foreground">Completed successfully</p>
                            </div>
                            <button 
                              onClick={() => handleDelete(goal.id)}
                              className="text-muted-foreground/50 hover:text-destructive p-2 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
