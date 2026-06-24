import { Layout } from "@/components/layout";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { 
  CheckSquare, 
  Target, 
  Briefcase, 
  Search, 
  Vault, 
  MessageCircle,
  ChevronRight
} from "lucide-react";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary({
    query: {
      queryKey: getGetDashboardSummaryQueryKey()
    }
  });

  return (
    <Layout>
      <div className="p-6 pt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
        
        <header className="space-y-2">
          <h1 className="text-4xl text-foreground">Welcome home.</h1>
          <p className="text-muted-foreground text-lg font-sans">
            Take your time. We're here to help you rebuild, step by step.
          </p>
        </header>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
            </div>
          </div>
        ) : summary ? (
          <div className="space-y-6">
            
            <section className="space-y-4">
              <h2 className="text-2xl font-serif text-foreground">Your Progress</h2>
              
              <Link href="/checklist" className="block">
                <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-white overflow-hidden">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-3">
                        <div className="bg-primary/10 p-2 rounded-lg text-primary">
                          <CheckSquare className="w-5 h-5" />
                        </div>
                        <h3 className="font-semibold text-lg">Checklist</h3>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>{summary.checklistCompleted} of {summary.checklistTotal} completed</span>
                        <span>{Math.round(summary.checklistProgress)}%</span>
                      </div>
                      <Progress value={summary.checklistProgress} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/goals" className="block">
                <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-white overflow-hidden">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-3">
                        <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                          <Target className="w-5 h-5" />
                        </div>
                        <h3 className="font-semibold text-lg">Goals</h3>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>{summary.activeGoals} active goals</span>
                        <span>Avg {Math.round(summary.averageGoalProgress)}%</span>
                      </div>
                      <Progress value={summary.averageGoalProgress} className="h-2 bg-orange-100 [&>div]:bg-orange-500" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-serif text-foreground">Explore</h2>
              
              <div className="grid grid-cols-2 gap-4">
                <Link href="/resources" className="block">
                  <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-blue-50/50 h-full">
                    <CardContent className="p-5 flex flex-col items-center justify-center text-center space-y-2 h-full">
                      <div className="bg-blue-100 p-3 rounded-full text-blue-600 mb-2">
                        <Search className="w-6 h-6" />
                      </div>
                      <h3 className="font-medium text-blue-900">Resources</h3>
                      <p className="text-xs text-blue-700/70">{summary.totalResources} available</p>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/jobs" className="block">
                  <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-green-50/50 h-full">
                    <CardContent className="p-5 flex flex-col items-center justify-center text-center space-y-2 h-full">
                      <div className="bg-green-100 p-3 rounded-full text-green-600 mb-2">
                        <Briefcase className="w-6 h-6" />
                      </div>
                      <h3 className="font-medium text-green-900">Jobs</h3>
                      <p className="text-xs text-green-700/70">{summary.savedJobs} saved</p>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/vault" className="block">
                  <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-purple-50/50 h-full">
                    <CardContent className="p-5 flex flex-col items-center justify-center text-center space-y-2 h-full">
                      <div className="bg-purple-100 p-3 rounded-full text-purple-600 mb-2">
                        <Vault className="w-6 h-6" />
                      </div>
                      <h3 className="font-medium text-purple-900">Vault</h3>
                      <p className="text-xs text-purple-700/70">{summary.vaultDocuments} docs</p>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/coach" className="block">
                  <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-primary/5 h-full">
                    <CardContent className="p-5 flex flex-col items-center justify-center text-center space-y-2 h-full">
                      <div className="bg-primary/20 p-3 rounded-full text-primary mb-2">
                        <MessageCircle className="w-6 h-6" />
                      </div>
                      <h3 className="font-medium text-primary">Coach Ant</h3>
                      <p className="text-xs text-primary/70">Always here</p>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            </section>

          </div>
        ) : null}

      </div>
    </Layout>
  );
}
