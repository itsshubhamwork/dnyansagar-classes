"use client";

import { useCallback, useState } from "react";
import { CloudinaryUploadResult, uploadToCloudinary, validateCloudinaryFile } from "@/lib/cloudinary";

export type CloudinaryUploadStatus = "idle" | "uploading" | "success" | "error";

export function useCloudinaryUpload(options?: { imagesOnly?: boolean }) {
  const [status, setStatus] = useState<CloudinaryUploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CloudinaryUploadResult | null>(null);

  const upload = useCallback(
    async (file: File) => {
      setError("");
      setResult(null);
      setProgress(0);

      try {
        validateCloudinaryFile(file, options);
        setStatus("uploading");
        const uploaded = await uploadToCloudinary(file, {
          onProgress: setProgress,
        });
        setResult(uploaded);
        setStatus("success");
        return uploaded;
      } catch (uploadError) {
        const message = uploadError instanceof Error ? uploadError.message : "Upload failed.";
        setError(message);
        setStatus("error");
        throw uploadError;
      }
    },
    [options],
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setProgress(0);
    setError("");
    setResult(null);
  }, []);

  return { upload, reset, status, progress, error, result };
}

