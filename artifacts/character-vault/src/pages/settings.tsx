import { useLocation } from "wouter";
import { RotateCcw, Sparkles, MessageSquareHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeedbackDialog } from "@/components/feedback-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useOnboarding } from "@/components/onboarding";
import { usePreferences } from "@/components/preferences";

export default function Settings() {
  const { resetOnboarding } = useOnboarding();
  const { reducedMotion, setReducedMotion } = usePreferences();
  const [, setLocation] = useLocation();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your AI Armory preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Accessibility
          </CardTitle>
          <CardDescription>Adjust how AI Armory looks and moves.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <Label htmlFor="reduced-motion" className="text-sm font-medium">
                Reduced Motion
              </Label>
              <p className="text-sm text-muted-foreground">
                Minimize animations and transitions across the app. Helpful if motion
                causes discomfort or distraction.
              </p>
            </div>
            <Switch
              id="reduced-motion"
              checked={reducedMotion}
              onCheckedChange={setReducedMotion}
              aria-label="Toggle reduced motion"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquareHeart className="h-5 w-5 text-primary" />
            Feedback
          </CardTitle>
          <CardDescription>
            Tell us what you liked, what confused you, bugs you found, or features you'd like.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FeedbackDialog
            trigger={
              <Button>
                <MessageSquareHeart className="h-4 w-4 mr-2" />
                Share feedback
              </Button>
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Onboarding</CardTitle>
          <CardDescription>
            Replay the welcome tour that introduces the core features of AI Armory.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={() => {
              resetOnboarding();
              setLocation("/");
            }}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Replay onboarding
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
