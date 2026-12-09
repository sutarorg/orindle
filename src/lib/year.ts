/**
 * Copyright year for the footer.
 * "use cache" makes it a build-time constant — allowed during prerendering under
 * cacheComponents (a raw `new Date()` in a component is not), and it refreshes
 * automatically on every production build.
 */
export async function copyrightYear(): Promise<number> {
  "use cache";
  return new Date().getFullYear();
}
