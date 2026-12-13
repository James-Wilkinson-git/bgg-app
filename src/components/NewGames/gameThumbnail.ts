export function hasRealGameThumbnail(value: unknown): boolean {
  if (value == null || typeof value !== "string") return false;
  const thumbnail = value.trim();
  if (!thumbnail || thumbnail === "N/A") return false;
  if (/placehold/i.test(thumbnail)) return false;
  if (/via\.placeholder/i.test(thumbnail)) return false;
  if (
    thumbnail.includes("/image/1657689") ||
    /(?:^|\/|_)pic1657689(?:\b|[._])/i.test(thumbnail)
  ) {
    return false;
  }
  return /^https?:\/\//i.test(thumbnail) || thumbnail.startsWith("//");
}
