import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { Loader2, Upload } from "lucide-react";
import { cn } from "@/lib/utils.js";
import api from "@/lib/api.js";

const ACCEPT = { "image/jpeg": [], "image/png": [], "image/webp": [] };

export function ImageUpload({
  folder,
  shape = "circle",
  value,
  onUpload,
  className,
  disabled,
  uploadIcon: UploadIcon = Upload,
  emptyHint = "Drop or click",
}) {
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  const onDrop = useCallback(
    async (files) => {
      const file = files[0];
      if (!file) return;
      setBusy(true);
      setProgress(0);
      const fd = new FormData();
      fd.append("file", file);
      try {
        const endpoint = folder === "avatar" ? "/upload/avatar" : "/upload/trip";
        const res = await api.post(endpoint, fd, {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (e) => {
            if (!e.total) return;
            setProgress(Math.round((e.loaded / e.total) * 100));
          },
        });
        const url = res.data?.data?.url;
        if (url) onUpload?.(url);
        toast.success("Image uploaded");
      } catch (err) {
        const msg = err.response?.data?.message || "Upload failed";
        toast.error(msg);
      } finally {
        setBusy(false);
        setProgress(0);
      }
    },
    [folder, onUpload],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxFiles: 1,
    disabled: disabled || busy,
    onDropRejected: () => toast.error("Use JPG, PNG, or WebP under the size limit"),
  });

  const isCircle = shape === "circle";

  return (
    <div
      className={cn(
        "relative flex cursor-pointer items-center justify-center overflow-hidden border-2 border-dashed border-stone-200 bg-input transition-colors hover:border-brand",
        isCircle ? "h-20 w-20 rounded-full" : "aspect-video w-full max-w-md rounded-2xl",
        className,
      )}
      {...getRootProps()}
    >
      <input {...getInputProps()} />
      {value ? (
        <img src={value} alt="" className={cn("h-full w-full object-cover", isCircle ? "rounded-full" : "")} />
      ) : (
        <div className="flex flex-col items-center gap-1 p-4 text-center text-xs text-muted-soft">
          <UploadIcon className="h-7 w-7 text-brand" />
          {emptyHint ? <span>{emptyHint}</span> : null}
        </div>
      )}
      {busy ? (
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-white/80",
            isCircle ? "rounded-full" : "",
          )}
        >
          <div className="relative flex h-full w-full items-center justify-center">
            <svg className={cn("absolute", isCircle ? "h-20 w-20" : "h-full w-full")} viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="#52b788"
                strokeWidth="8"
                strokeDasharray={`${(progress / 100) * 276} 276`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <Loader2 className="relative h-6 w-6 animate-spin text-brand" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
