import { Layout } from "@/components/layout";
import { useListResources, getListResourcesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Search, MapPin, Globe, Phone, Clock, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function Resources() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | undefined>(undefined);

  const { data: resources, isLoading } = useListResources(
    { search: search || undefined, category },
    { query: { queryKey: getListResourcesQueryKey({ search: search || undefined, category }) } }
  );

  const categories = ["All", "Housing", "Employment", "Healthcare", "Documents", "Food", "Legal"];

  return (
    <Layout>
      <div className="p-6 pt-12 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out flex-1 flex flex-col">
        <header className="space-y-2">
          <h1 className="text-3xl text-foreground font-serif">Find Resources</h1>
          <p className="text-muted-foreground">Local support for your journey.</p>
        </header>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search for help..." 
              className="pl-10 rounded-2xl bg-white border-none shadow-sm h-12 text-base"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="flex overflow-x-auto pb-2 -mx-6 px-6 space-x-2 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat === "All" ? undefined : cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  (cat === "All" && !category) || category === cat 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-white text-muted-foreground hover:bg-secondary/50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 flex-1">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-2xl" />
            ))
          ) : resources?.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="bg-secondary/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium text-foreground">No resources found</h3>
              <p className="text-muted-foreground text-sm max-w-[250px] mx-auto">
                We couldn't find anything matching your search. Try adjusting your filters.
              </p>
            </div>
          ) : (
            resources?.map(resource => (
              <Link key={resource.id} href={`/resources/${resource.id}`}>
                <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-white overflow-hidden cursor-pointer active:scale-[0.98]">
                  <CardContent className="p-5 flex justify-between items-center">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-medium px-2 py-1 rounded-md bg-secondary/80 text-secondary-foreground">
                          {resource.category}
                        </span>
                      </div>
                      <h3 className="font-semibold text-lg line-clamp-1">{resource.title}</h3>
                      {resource.address && (
                        <div className="flex items-center text-sm text-muted-foreground mt-2">
                          <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                          <span className="line-clamp-1">{resource.address}</span>
                        </div>
                      )}
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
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
