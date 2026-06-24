import { useState, useCallback } from "react";

interface UploadResponse {
  uploadURL: string;
  objectPath: string;
}

interface UploadResult {
  servingUrl: string;
  objectPath: string;
}

interface UseUploadOptions {
  onSuccess?: (result: UploadResult, file: File) => void;
  onError?: (error: Error) => void;
}

/**
 * Two-step presigned URL upload:
 * 1. POST /api/storage/uploads/request-url  (sends JSON metadata, gets back presigned URL)
 * 2. PUT <presigned-url>                    (uploads file bytes directly to GCS)
 *
 * Returns the objectPath to persist (e.g. via createVaultDocument) plus a serving URL.
 */
export function useUpload(options: UseUploadOptions = {}) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [progress, setProgress] = useState(0);

  const uploadFile = useCallback(
    async (file: File): Promise<UploadResult | null> => {
      setIsUploading(true);
      setError(null);
      setProgress(10);

      try {
        const metaRes = await fetch("/api/storage/uploads/request-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: file.name,
            size: file.size,
            contentType: file.type || "application/octet-stream",
          }),
        });

        if (!metaRes.ok) {
          const err = await metaRes.json().catch(() => ({}));
          throw new Error(err.error || "Failed to get upload URL");
        }

        const { uploadURL, objectPath }: UploadResponse = await metaRes.json();
        setProgress(40);

        const putRes = await fetch(uploadURL, {
          method: "PUT",
          body: file,
          headers: { "Content-Type": file.type || "application/octet-stream" },
        });

        if (!putRes.ok) {
          throw new Error("Failed to upload file to storage");
        }

        setProgress(100);

        const result: UploadResult = {
          servingUrl: `/api/storage${objectPath}`,
          objectPath,
        };
        options.onSuccess?.(result, file);
        return result;
      } catch (err) {
        const e = err instanceof Error ? err : new Error("Upload failed");
        setError(e);
        options.onError?.(e);
        return null;
      } finally {
        setIsUploading(false);
        setTimeout(() => setProgress(0), 800);
      }
    },
    [options],
  );

  return { uploadFile, isUploading, error, progress };
}
