import { Layout } from "@/components/layout";
import { useGetResource, getGetResourceQueryKey } from "@workspace/api-client-react";
import { useRoute, Link } from "wouter";
import { MapPin, Globe, Phone, Clock, ArrowLeft, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function ResourceDetail() {
  const [, params] = useRoute("/resources/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: resource, isLoading } = useGetResource(id, {
    query: {
      enabled: !!id,
      queryKey: getGetResourceQueryKey(id)
    }
  });

  return (
    <Layout>
      <div className="p-6 pt-12 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out flex-1 flex flex-col bg-white">
        <Link href="/resources" className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors w-fit">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Resources
        </Link>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-8 w-1/4 rounded-lg" />
            <Skeleton className="h-10 w-3/4 rounded-lg" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          </div>
        ) : resource ? (
          <div className="space-y-8">
            <header className="space-y-3">
              <span className="text-xs font-medium px-3 py-1 rounded-md bg-secondary text-secondary-foreground inline-block">
                {resource.category}
              </span>
              <h1 className="text-3xl text-foreground font-serif leading-tight">{resource.title}</h1>
              <p className="text-muted-foreground text-lg leading-relaxed">{resource.description}</p>
            </header>

            <div className="space-y-4 bg-background p-6 rounded-3xl border border-border/50">
              {resource.address && (
                <div className="flex items-start space-x-4">
                  <div className="bg-white p-2 rounded-xl text-primary shadow-sm border border-border/50 mt-1">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-1">Address</h3>
                    <p className="text-muted-foreground text-sm">{resource.address}</p>
                  </div>
                </div>
              )}

              {resource.phone && (
                <div className="flex items-start space-x-4">
                  <div className="bg-white p-2 rounded-xl text-primary shadow-sm border border-border/50 mt-1">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-1">Phone</h3>
                    <a href={`tel:${resource.phone}`} className="text-primary text-sm hover:underline">
                      {resource.phone}
                    </a>
                  </div>
                </div>
              )}

              {resource.hours && (
                <div className="flex items-start space-x-4">
                  <div className="bg-white p-2 rounded-xl text-primary shadow-sm border border-border/50 mt-1">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-1">Hours</h3>
                    <p className="text-muted-foreground text-sm">{resource.hours}</p>
                  </div>
                </div>
              )}

              {resource.website && (
                <div className="flex items-start space-x-4">
                  <div className="bg-white p-2 rounded-xl text-primary shadow-sm border border-border/50 mt-1">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-foreground mb-1">Website</h3>
                    <a 
                      href={resource.website} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-primary text-sm hover:underline inline-flex items-center break-all"
                    >
                      {resource.website}
                      <ExternalLink className="w-3 h-3 ml-1 flex-shrink-0" />
                    </a>
                  </div>
                </div>
              )}
            </div>
            
            {resource.website && (
               <Button asChild className="w-full h-14 rounded-2xl text-lg shadow-md" size="lg">
                 <a href={resource.website} target="_blank" rel="noopener noreferrer">
                   Visit Website
                 </a>
               </Button>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">Resource not found.</div>
        )}
      </div>
    </Layout>
  );
}
