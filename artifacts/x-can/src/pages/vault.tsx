import { Layout } from "@/components/layout";
import { 
  useListVaultDocuments, 
  useCreateVaultDocument, 
  useDeleteVaultDocument,
  getListVaultDocumentsQueryKey,
  getGetDashboardSummaryQueryKey
} from "@workspace/api-client-react";
import { Upload, FileText, Trash2, ShieldCheck, Download, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useUpload } from "@/hooks/use-upload";
import { useRef } from "react";
import { formatDistanceToNow } from "date-fns";

export default function Vault() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: documents, isLoading } = useListVaultDocuments({
    query: { queryKey: getListVaultDocumentsQueryKey() }
  });

  const createDoc = useCreateVaultDocument();
  const deleteDoc = useDeleteVaultDocument();

  const { uploadFile, isUploading, progress } = useUpload({
    onSuccess: (result, file) => {
      createDoc.mutate({
        data: {
          name: file.name,
          objectPath: result.objectPath,
          contentType: file.type,
          size: file.size,
        }
      }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListVaultDocumentsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({ title: "Document stored safely" });
        },
        onError: () => {
          toast({ title: "Failed to save document metadata", variant: "destructive" });
        }
      });
    },
    onError: (err) => {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    }
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDelete = (id: number) => {
    if(!confirm("Remove this document from the vault?")) return;
    deleteDoc.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListVaultDocumentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  const formatSize = (bytes?: number | null) => {
    if (!bytes) return "Unknown size";
    const mb = bytes / (1024 * 1024);
    if (mb < 1) return `${Math.round(bytes / 1024)} KB`;
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <Layout>
      <div className="p-6 pt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out flex-1 flex flex-col bg-background">
        <header className="space-y-3">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-8 h-8 text-purple-600" />
            <h1 className="text-3xl text-foreground font-serif">Secure Vault</h1>
          </div>
          <p className="text-muted-foreground">Keep your ID, certificates, and important letters safe.</p>
        </header>

        <div className="bg-purple-50/50 p-6 rounded-3xl border border-purple-100/50 flex flex-col items-center justify-center text-center space-y-4">
          <div className="bg-white w-16 h-16 rounded-full shadow-sm flex items-center justify-center text-purple-600">
            {isUploading ? <Loader2 className="w-8 h-8 animate-spin" /> : <Upload className="w-8 h-8" />}
          </div>
          
          <div>
            <h3 className="font-medium text-purple-950 text-lg">
              {isUploading ? `Uploading... ${progress}%` : "Store a new document"}
            </h3>
            <p className="text-sm text-purple-700/80 mt-1 max-w-[250px]">
              {isUploading ? "Please wait while we secure your file." : "Upload a photo or PDF from your phone."}
            </p>
          </div>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            className="hidden" 
            accept="image/*,.pdf,.doc,.docx"
          />
          <Button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || createDoc.isPending}
            className="rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-sm w-full max-w-[200px]"
          >
            Select File
          </Button>
        </div>

        <div className="space-y-4 flex-1">
          <h2 className="text-xl font-serif text-foreground">Your Documents</h2>
          
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          ) : documents?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Your vault is empty.
            </div>
          ) : (
            <div className="space-y-3 pb-8">
              {documents?.map(doc => (
                <Card key={doc.id} className="rounded-2xl border-none shadow-sm hover:shadow-md transition-shadow bg-white overflow-hidden">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="bg-purple-100 p-3 rounded-xl text-purple-600 flex-shrink-0">
                      <FileText className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground line-clamp-1">{doc.name}</h3>
                      <div className="flex items-center text-xs text-muted-foreground mt-1 space-x-2">
                        <span>{formatSize(doc.size)}</span>
                        <span>•</span>
                        <span>{formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}</span>
                      </div>
                    </div>

                    <div className="flex gap-1 flex-shrink-0">
                      <a 
                        href={`/api/storage${doc.objectPath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-muted-foreground hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Download/View"
                      >
                        <Download className="w-5 h-5" />
                      </a>
                      <button 
                        onClick={() => handleDelete(doc.id)}
                        disabled={deleteDoc.isPending}
                        className="p-2 text-muted-foreground hover:text-destructive hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
