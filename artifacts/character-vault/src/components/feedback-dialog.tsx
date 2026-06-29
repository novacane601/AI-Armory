import { useState, type ReactNode } from "react";
import { useCreateFeedback, type FeedbackInput } from "@workspace/api-client-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const FIELDS = [
  {
    key: "liked" as const,
    label: "What you liked",
    placeholder: "What worked well or felt great to use?",
  },
  {
    key: "confused" as const,
    label: "What confused you",
    placeholder: "Anything unclear, hard to find, or surprising?",
  },
  {
    key: "bugs" as const,
    label: "Bugs you found",
    placeholder: "Something broken or not behaving as expected?",
  },
  {
    key: "features" as const,
    label: "Features you want",
    placeholder: "What would make AI Armory better for you?",
  },
];

type FormState = { liked: string; confused: string; bugs: string; features: string };

const EMPTY: FormState = { liked: "", confused: "", bugs: "", features: "" };

export function FeedbackDialog({ trigger }: { trigger: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const { toast } = useToast();
  const createFeedback = useCreateFeedback();

  const hasContent = Object.values(form).some((v) => v.trim().length > 0);

  const handleSubmit = () => {
    if (!hasContent) {
      toast({
        title: "Nothing to send yet",
        description: "Fill in at least one field before submitting.",
        variant: "destructive",
      });
      return;
    }
    const payload: FeedbackInput = {};
    for (const { key } of FIELDS) {
      const value = form[key].trim();
      if (value) payload[key] = value;
    }
    createFeedback.mutate(
      { data: payload },
      {
        onSuccess: () => {
          toast({
            title: "Feedback sent",
            description: "Thank you — your words help us forge a better Armory.",
          });
          setForm(EMPTY);
          setOpen(false);
        },
        onError: () => {
          toast({
            title: "Couldn't send feedback",
            description: "Something went wrong. Please try again in a moment.",
            variant: "destructive",
          });
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Share your feedback</DialogTitle>
          <DialogDescription>
            Tell us what's working and what isn't. Every field is optional — fill in
            whatever's on your mind.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {FIELDS.map(({ key, label, placeholder }) => (
            <div key={key} className="space-y-1.5">
              <Label htmlFor={`feedback-${key}`} className="text-sm font-medium">
                {label}
              </Label>
              <Textarea
                id={`feedback-${key}`}
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                rows={2}
                className="resize-none"
              />
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={createFeedback.isPending}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createFeedback.isPending}>
            {createFeedback.isPending ? "Sending…" : "Send feedback"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
