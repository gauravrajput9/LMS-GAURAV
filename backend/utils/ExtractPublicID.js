export const extractPublicId = (url) => {
  if (!url || typeof url !== "string" || !url.includes("/upload/")) {
    return null;
  }
  const parts = url.split("/upload/")[1]; // e.g. "v123456/users/abc/photo.jpg"
  if (!parts) return null;
  const noExtension = parts.split(".").slice(0, -1).join(".") || parts;
  const segments = noExtension.split("/");
  if (/^v\d+$/.test(segments[0])) {
    segments.shift(); // remove version (e.g., "v123456")
  }
  return segments.join("/") || null;
};
