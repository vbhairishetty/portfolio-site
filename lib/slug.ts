/** Turns a name into an id usable in links, e.g. "Mindlr AI" → "mindlr-ai". Shared by the page and the assistant. */
export const slug = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
