import { useLocation } from "wouter";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useOnboarding } from "@/components/onboarding";

export default function Settings() {
  const { resetOnboarding } = useOnboarding();
  const [, setLocation] = useLocation();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your AI Armory preferences.</p>
      </div>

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
