const CLOUDINARY_UPLOAD_SEGMENT = "/image/upload/";

export function optimizeCloudinaryUrl(url?: string | null, options = "f_auto,q_auto") {
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes(CLOUDINARY_UPLOAD_SEGMENT)) return url;
  if (url.includes("/f_auto") || url.includes("/q_auto")) return url;

  return url.replace(CLOUDINARY_UPLOAD_SEGMENT, `${CLOUDINARY_UPLOAD_SEGMENT}${options}/`);
}

export function getYoutubeId(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      return parsed.searchParams.get("v") || parsed.pathname.match(/\/embed\/([^/?#]+)/)?.[1] || "";
    }
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "").split("?")[0];
    }
  } catch {
    return "";
  }

  return "";
}

export function getYoutubeThumbnail(url: string) {
  const videoId = getYoutubeId(url);
  return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "";
}

export function toVideoEmbedUrl(url: string) {
  const youtubeId = getYoutubeId(url);
  if (youtubeId) return `https://www.youtube.com/embed/${youtubeId}`;

  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("vimeo.com")) {
      const videoId = parsed.pathname.replace("/", "");
      return videoId ? `https://player.vimeo.com/video/${videoId}` : url;
    }
  } catch {
    return url;
  }

  return url;
}
