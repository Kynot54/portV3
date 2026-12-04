const URL_RE = /https?:\/\/\S+/g;

/**
 * X's weighted length: every link counts 23, and characters outside X's
 * light ranges (most CJK and emoji) count 2.
 */
export function xLength(text: string): number {
  const links = text.match(URL_RE) ?? [];
  let n = links.length * 23;
  for (const ch of text.replace(URL_RE, "")) {
    const c = ch.codePointAt(0)!;
    const light =
      c <= 4351 ||
      (c >= 8192 && c <= 8205) ||
      (c >= 8208 && c <= 8223) ||
      (c >= 8242 && c <= 8247);
    n += light ? 1 : 2;
  }
  return n;
}
