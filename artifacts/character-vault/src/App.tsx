import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import CharacterForm from "@/pages/character-form";
import CharacterDetail from "@/pages/character-detail";
import Projects from "@/pages/projects";
import ProjectDetail from "@/pages/project-detail";
import { Layout } from "@/components/layout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      // Don't refetch when the window regains focus. Opening the OS file picker
      // blurs/refocuses the window, and a focus refetch arriving mid-edit can
      // clobber in-progress form state (e.g. a freshly uploaded profile photo).
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/characters/new">
          {() => <CharacterForm />}
        </Route>
        <Route path="/characters/:id/edit">
          {(params) => <CharacterForm characterId={Number(params.id)} />}
        </Route>
        <Route path="/characters/:id" component={CharacterDetail} />
        <Route path="/projects" component={Projects} />
        <Route path="/projects/:id" component={ProjectDetail} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
