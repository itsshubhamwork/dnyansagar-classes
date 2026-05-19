export const CLOUDINARY_ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
] as const;

export const CLOUDINARY_ACCEPT = ".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf";

export type CloudinaryAllowedType = (typeof CLOUDINARY_ALLOWED_TYPES)[number];

export type CloudinaryUploadResult = {
  secureUrl: string;
  publicId: string;
  resourceType: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  originalFilename?: string;
};

export type CloudinaryUploadOptions = {
  onProgress?: (progress: number) => void;
};

type CloudinaryResponse = {
  secure_url?: string;
  public_id?: string;
  resource_type?: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  original_filename?: string;
  error?: {
    message?: string;
  };
};

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export function getCloudinaryConfig() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim() || "dnyansagar_uploads";

  if (!cloudName) {
    throw new Error("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is missing.");
  }

  return { cloudName, uploadPreset };
}

export function validateCloudinaryFile(file: File, options?: { imagesOnly?: boolean }) {
  const allowedTypes = options?.imagesOnly
    ? CLOUDINARY_ALLOWED_TYPES.filter((type) => type.startsWith("image/"))
    : CLOUDINARY_ALLOWED_TYPES;

  if (!allowedTypes.includes(file.type as CloudinaryAllowedType)) {
    throw new Error(options?.imagesOnly ? "Upload a PNG, JPG, JPEG, or WEBP image." : "Upload a PNG, JPG, JPEG, WEBP, or PDF file.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large. Maximum upload size is 25 MB.");
  }
}

export function uploadToCloudinary(file: File, options: CloudinaryUploadOptions = {}) {
  validateCloudinaryFile(file);

  const { cloudName, uploadPreset } = getCloudinaryConfig();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`);

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      options.onProgress?.(Math.min(99, Math.round((event.loaded / event.total) * 100)));
    };

    xhr.onerror = () => reject(new Error("Network error while uploading to Cloudinary."));
    xhr.ontimeout = () => reject(new Error("Cloudinary upload timed out. Please try again."));
    xhr.onload = () => {
      let payload: CloudinaryResponse | null = null;

      try {
        payload = JSON.parse(xhr.responseText) as CloudinaryResponse;
      } catch {
        reject(new Error("Cloudinary returned an invalid response."));
        return;
      }

      if (xhr.status < 200 || xhr.status >= 300 || !payload.secure_url) {
        reject(new Error(payload?.error?.message ?? "Cloudinary upload failed."));
        return;
      }

      options.onProgress?.(100);
      resolve({
        secureUrl: payload.secure_url,
        publicId: payload.public_id ?? "",
        resourceType: payload.resource_type ?? "auto",
        format: payload.format ?? "",
        bytes: payload.bytes ?? file.size,
        width: payload.width,
        height: payload.height,
        originalFilename: payload.original_filename,
      });
    };

    xhr.send(formData);
  });
}

