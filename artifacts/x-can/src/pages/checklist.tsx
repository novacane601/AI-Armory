import { Layout } from "@/components/layout";
import { 
  useListChecklist, 
  useCreateChecklistItem, 
  useUpdateChecklistItem, 
  useDeleteChecklistItem,
  getListChecklistQueryKey,
  getGetDashboardSummaryQueryKey
} from "@workspace/api-client-react";
import { Plus, Check, Circle, Trash2, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Checklist() {
  const [isAdding, setIsAdding] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: items, isLoading } = useListChecklist({
    query: { queryKey: getListChecklistQueryKey() }
  });

  const createItem = useCreateChecklistItem();
  const updateItem = useUpdateChecklistItem();
  const deleteItem = useDeleteChecklistItem();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;
    
    createItem.mutate({ data: { title: newItemTitle.trim(), category: "General" } }, {
      onSuccess: () => {
        setNewItemTitle("");
        setIsAdding(false);
        queryClient.invalidateQueries({ queryKey: getListChecklistQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to add item", variant: "destructive" });
      }
    });
  };

  const handleToggle = (id: number, completed: boolean) => {
    updateItem.mutate({ id, data: { completed: !completed } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListChecklistQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  const handleDelete = (id: number) => {
    deleteItem.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListChecklistQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  // Group by completed status
  const pendingItems = items?.filter(i => !i.completed) || [];
  const completedItems = items?.filter(i => i.completed) || [];

  return (
    <Layout>
      <div className="p-6 pt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out flex-1 flex flex-col bg-background">
        <header className="space-y-2">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl text-foreground font-serif">Checklist</h1>
            <Button 
              size="icon" 
              className="rounded-full h-10 w-10 bg-primary hover:bg-primary/90 shadow-sm"
              onClick={() => setIsAdding(true)}
            >
              <Plus className="w-5 h-5 text-white" />
            </Button>
          </div>
          <p className="text-muted-foreground">Take it one step at a time.</p>
        </header>

        {isAdding && (
          <div className="bg-white p-4 rounded-2xl border border-border shadow-sm animate-in zoom-in-95 duration-200">
            <form onSubmit={handleCreate} className="flex gap-2">
              <Input
                autoFocus
                placeholder="What needs to be done?"
                value={newItemTitle}
                onChange={e => setNewItemTitle(e.target.value)}
                className="rounded-xl border-border bg-transparent"
                disabled={createItem.isPending}
              />
              <Button 
                type="submit" 
                disabled={!newItemTitle.trim() || createItem.isPending}
                className="rounded-xl px-6"
              >
                Add
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                size="icon"
                onClick={() => setIsAdding(false)}
                className="rounded-xl"
              >
                <X className="w-5 h-5" />
              </Button>
            </form>
          </div>
        )}

        <div className="space-y-6 flex-1">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {/* Pending Items */}
              <div className="space-y-3">
                {pendingItems.length === 0 && !isLoading && !isAdding && completedItems.length === 0 ? (
                   <div className="text-center py-12 space-y-3">
                    <div className="bg-secondary/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                      <Check className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-medium text-foreground">You're all caught up</h3>
                    <p className="text-muted-foreground text-sm max-w-[250px] mx-auto">
                      Add a new item to keep the momentum going.
                    </p>
                  </div>
                ) : null}

                {pendingItems.map(item => (
                  <div 
                    key={item.id} 
                    className="group bg-white p-4 rounded-2xl border-none shadow-sm flex items-start gap-4 transition-all hover:shadow-md"
                  >
                    <button 
                      onClick={() => handleToggle(item.id, item.completed)}
                      className="mt-0.5 text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
                    >
                      <Circle className="w-6 h-6" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground text-base leading-snug break-words">{item.title}</p>
                      {item.description && (
                        <p className="text-muted-foreground text-sm mt-1">{item.description}</p>
                      )}
                    </div>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="text-muted-foreground/30 hover:text-destructive transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Completed Items */}
              {completedItems.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-muted-foreground pl-2 uppercase tracking-wider">Completed</h3>
                  {completedItems.map(item => (
                    <div 
                      key={item.id} 
                      className="group bg-transparent p-4 rounded-2xl border border-border/50 flex items-start gap-4 opacity-70 transition-opacity hover:opacity-100"
                    >
                      <button 
                        onClick={() => handleToggle(item.id, item.completed)}
                        className="mt-0.5 text-primary flex-shrink-0"
                      >
                        <div className="bg-primary text-white rounded-full p-1">
                          <Check className="w-4 h-4" />
                        </div>
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-muted-foreground text-base leading-snug line-through break-words">{item.title}</p>
                      </div>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="text-muted-foreground/30 hover:text-destructive transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
