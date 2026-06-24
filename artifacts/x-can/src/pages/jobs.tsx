import { Layout } from "@/components/layout";
import { useListJobs, useToggleSaveJob, getListJobsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Search, MapPin, Briefcase, Bookmark, BookmarkCheck, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [filterSaved, setFilterSaved] = useState(false);
  const queryClient = useQueryClient();

  const { data: jobs, isLoading } = useListJobs(
    { search: search || undefined, saved: filterSaved ? true : undefined },
    { query: { queryKey: getListJobsQueryKey({ search: search || undefined, saved: filterSaved ? true : undefined }) } }
  );

  const toggleSave = useToggleSaveJob();

  const handleToggleSave = (id: number, currentSaved: boolean, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave.mutate({ id, data: { saved: !currentSaved } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  return (
    <Layout>
      <div className="p-6 pt-12 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out flex-1 flex flex-col">
        <header className="space-y-2">
          <h1 className="text-3xl text-foreground font-serif">Find Work</h1>
          <p className="text-muted-foreground">Second-chance friendly opportunities.</p>
        </header>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search jobs or companies..." 
              className="pl-10 rounded-2xl bg-white border-none shadow-sm h-12 text-base"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setFilterSaved(false)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                !filterSaved 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-white text-muted-foreground hover:bg-secondary/50"
              }`}
            >
              All Jobs
            </button>
            <button
              onClick={() => setFilterSaved(true)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center ${
                filterSaved 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-white text-muted-foreground hover:bg-secondary/50"
              }`}
            >
              <Bookmark className="w-4 h-4 mr-1.5" />
              Saved
            </button>
          </div>
        </div>

        <div className="space-y-4 flex-1">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-full rounded-2xl" />
            ))
          ) : jobs?.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="bg-secondary/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                <Briefcase className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium text-foreground">No jobs found</h3>
              <p className="text-muted-foreground text-sm max-w-[250px] mx-auto">
                {filterSaved ? "You haven't saved any jobs yet." : "We couldn't find any jobs matching your search."}
              </p>
            </div>
          ) : (
            jobs?.map(job => (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-white overflow-hidden cursor-pointer active:scale-[0.98]">
                  <CardContent className="p-5 flex flex-col space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-lg line-clamp-1 pr-4">{job.title}</h3>
                        <p className="text-muted-foreground text-sm font-medium">{job.company}</p>
                      </div>
                      <button 
                        onClick={(e) => handleToggleSave(job.id, job.saved, e)}
                        className="p-2 -m-2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                      >
                        {job.saved ? (
                          <BookmarkCheck className="w-6 h-6 text-primary fill-primary/20" />
                        ) : (
                          <Bookmark className="w-6 h-6" />
                        )}
                      </button>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mt-2">
                      <div className="flex items-center text-xs font-medium px-2 py-1 rounded-md bg-secondary text-secondary-foreground">
                        <MapPin className="w-3 h-3 mr-1" />
                        {job.location}
                      </div>
                      <div className="flex items-center text-xs font-medium px-2 py-1 rounded-md bg-secondary text-secondary-foreground">
                        <Briefcase className="w-3 h-3 mr-1" />
                        {job.type}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
