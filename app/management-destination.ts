/** Only same-site management routes may be used as a post-login destination. */
export function managementDestination(value: unknown): string {
  if (value === "/import") return value;
  if (typeof value !== "string") return "/";
  const match = /^\/songs\/([^/?#\\]+)\/manage$/.exec(value);
  if (!match) return "/";
  try {
    const slug = decodeURIComponent(match[1]);
    if (!slug || slug === "." || slug === ".." || /[\/\\\x00-\x1f\x7f]/.test(slug)) return "/";
    return `/songs/${encodeURIComponent(slug)}/manage`;
  } catch {
    return "/";
  }
}
