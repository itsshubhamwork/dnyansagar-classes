"use client";

import { ChangeEvent, DragEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { CLOUDINARY_ACCEPT } from "@/lib/cloudinary";
import { useCloudinaryUpload } from "@/hooks/useCloudinaryUpload";

type CloudinaryUploadProps = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  name?: string;
  required?: boolean;
  imagesOnly?: boolean;
};

function formatBytes(bytes: number) {
  if (!bytes) return "0 KB";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}

export function CloudinaryUpload({ label, value, onChange, name, required, imagesOnly }: CloudinaryUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [localPreview, setLocalPreview] = useState("");
  const [lastFile, setLastFile] = useState<File | null>(null);
  const { upload, status, progress, error, reset } = useCloudinaryUpload({ imagesOnly });

  const isImage = useMemo(() => {
    const url = localPreview || value;
    return /\.(png|jpe?g|webp)(\?|$)/i.test(url) || url.startsWith("blob:");
  }, [localPreview, value]);

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  async function handleFile(file?: File) {
    if (!file) return;
    reset();
    setLastFile(file);
    setFileName(file.name);
    setFileSize(file.size);

    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(file.type.startsWith("image/") ? URL.createObjectURL(file) : "");

    const uploaded = await upload(file);
    onChange(uploaded.secureUrl);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    handleFile(event.target.files?.[0]).catch(() => undefined);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files?.[0]).catch(() => undefined);
  }

  const hasValue = Boolean(value);
  const complete = status === "success" && hasValue;

  return (
    <div className="space-y-3">
      {name ? <input type="hidden" name={name} value={value} required={required} /> : null}
      <label
        htmlFor={inputId}
        onDragEnter={() => setDragging(true)}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`group block cursor-pointer overflow-hidden rounded-3xl border p-4 shadow-xl shadow-slate-200/70 backdrop-blur-xl transition ${
          dragging
            ? "border-cyan-300 bg-cyan-50/85"
            : complete
              ? "border-emerald-200 bg-emerald-50/80"
              : error
                ? "border-rose-200 bg-rose-50/80"
                : "border-white/80 bg-white/72 hover:border-cyan-200 hover:bg-white/90"
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          className="sr-only"
          accept={imagesOnly ? ".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" : CLOUDINARY_ACCEPT}
          onChange={handleInputChange}
        />

        <div className="grid gap-4 sm:grid-cols-[132px_1fr] sm:items-center">
          <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl border border-white/70 bg-slate-950/90 text-white">
            {isImage && (localPreview || value) ? (
              <Image src={localPreview || value} alt="" fill sizes="132px" className="object-cover" unoptimized={Boolean(localPreview)} />
            ) : (
              <div className="px-4 text-center">
                <div className="mx-auto grid size-11 place-items-center rounded-2xl bg-white/10 text-lg font-black">
                  {imagesOnly ? "IMG" : "PDF"}
                </div>
                <p className="mt-3 text-xs font-black uppercase tracking-[0.14em] text-slate-300">
                  {imagesOnly ? "Image" : "File"}
                </p>
              </div>
            )}
            {status === "uploading" ? (
              <div className="absolute inset-0 grid place-items-center bg-slate-950/70">
                <span className="size-9 animate-spin rounded-full border-4 border-white/30 border-t-cyan-300" />
              </div>
            ) : null}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-950 px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-white">
                {label}
              </span>
              {complete ? <span className="rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-black text-white">Uploaded</span> : null}
              {error ? <span className="rounded-full bg-rose-500 px-3 py-1 text-[11px] font-black text-white">Error</span> : null}
            </div>
            <p className="mt-3 text-sm font-black text-slate-950">
              Drag and drop here, or click to choose a file
            </p>
            <p className="mt-1 text-xs font-bold leading-5 text-slate-500">
              {imagesOnly ? "PNG, JPG, JPEG, WEBP accepted." : "PNG, JPG, JPEG, WEBP, and PDF accepted."}
            </p>

            {fileName ? (
              <p className="mt-3 truncate rounded-2xl bg-white/80 px-3 py-2 text-xs font-bold text-slate-600">
                {fileName} - {formatBytes(fileSize)}
              </p>
            ) : hasValue ? (
              <p className="mt-3 truncate rounded-2xl bg-white/80 px-3 py-2 text-xs font-bold text-slate-600">{value}</p>
            ) : null}

            {status === "uploading" ? (
              <div className="mt-4">
                <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-[0.12em] text-slate-500">
                  <span>Uploading</span>
                  <span>{progress}%</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-emerald-400 transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-white/80 px-3 py-2">
                <p className="min-w-0 flex-1 text-xs font-black text-rose-700">{error}</p>
                {lastFile ? (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      handleFile(lastFile).catch(() => undefined);
                    }}
                    className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-black text-white"
                  >
                    Retry
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </label>
    </div>
  );
}
