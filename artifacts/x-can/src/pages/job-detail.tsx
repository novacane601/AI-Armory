import { Layout } from "@/components/layout";
import { useGetJob, useToggleSaveJob, getGetJobQueryKey, getListJobsQueryKey } from "@workspace/api-client-react";
import { useRoute, Link } from "wouter";
import { MapPin, Briefcase, DollarSign, ArrowLeft, Bookmark, BookmarkCheck, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { formatDistanceToNow } from "date-fns";

export default function JobDetail() {
  const [, params] = useRoute("/jobs/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const queryClient = useQueryClient();

  const { data: job, isLoading } = useGetJob(id, {
    query: {
      enabled: !!id,
      queryKey: getGetJobQueryKey(id)
    }
  });

  const toggleSave = useToggleSaveJob();

  const handleToggleSave = () => {
    if (!job) return;
    toggleSave.mutate({ id: job.id, data: { saved: !job.saved } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetJobQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  return (
    <Layout>
      <div className="p-6 pt-12 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out flex-1 flex flex-col bg-white">
        <Link href="/jobs" className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors w-fit">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Jobs
        </Link>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-8 w-1/4 rounded-lg" />
            <Skeleton className="h-10 w-3/4 rounded-lg" />
            <Skeleton className="h-6 w-1/2 rounded-lg" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          </div>
        ) : job ? (
          <div className="space-y-8 pb-24">
            <header className="space-y-3 relative">
              <div className="flex justify-between items-start">
                <div className="space-y-2 pr-12">
                  <h1 className="text-3xl text-foreground font-serif leading-tight">{job.title}</h1>
                  <p className="text-primary text-xl font-medium">{job.company}</p>
                </div>
                <button 
                  onClick={handleToggleSave}
                  disabled={toggleSave.isPending}
                  className="absolute top-1 right-0 p-2 -m-2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                >
                  {job.saved ? (
                    <BookmarkCheck className="w-8 h-8 text-primary fill-primary/20" />
                  ) : (
                    <Bookmark className="w-8 h-8" />
                  )}
                </button>
              </div>
              
              <div className="flex flex-wrap gap-2 pt-2">
                <div className="flex items-center text-sm font-medium px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground">
                  <MapPin className="w-4 h-4 mr-1.5" />
                  {job.location}
                </div>
                <div className="flex items-center text-sm font-medium px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground">
                  <Briefcase className="w-4 h-4 mr-1.5" />
                  {job.type}
                </div>
                {job.payRange && (
                  <div className="flex items-center text-sm font-medium px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground">
                    <DollarSign className="w-4 h-4 mr-1.5" />
                    {job.payRange}
                  </div>
                )}
              </div>
              
              <p className="text-xs text-muted-foreground pt-2">
                Posted {formatDistanceToNow(new Date(job.postedAt), { addSuffix: true })}
              </p>
            </header>

            <div className="space-y-4">
              <h2 className="text-xl font-serif text-foreground">Job Description</h2>
              <div className="prose prose-sm prose-p:text-muted-foreground prose-p:leading-relaxed max-w-none">
                <p className="whitespace-pre-wrap">{job.description}</p>
              </div>
            </div>

            {job.secondChanceFriendly && (
              <div className="bg-green-50 text-green-800 p-4 rounded-2xl border border-green-100 flex items-start space-x-3">
                <div className="bg-green-100 p-2 rounded-full mt-0.5">
                  <Briefcase className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <h4 className="font-medium text-green-900">Second Chance Friendly</h4>
                  <p className="text-sm mt-1 text-green-700">This employer has a track record of hiring individuals with records. You are encouraged to apply.</p>
                </div>
              </div>
            )}
            
            {job.applyUrl && (
               <div className="fixed bottom-[85px] left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-border">
                 <Button asChild className="w-full h-14 rounded-2xl text-lg shadow-lg shadow-primary/20" size="lg">
                   <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">
                     Apply Now <ExternalLink className="w-5 h-5 ml-2" />
                   </a>
                 </Button>
               </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">Job not found.</div>
        )}
      </div>
    </Layout>
  );
}
