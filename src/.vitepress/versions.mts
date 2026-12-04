/** The Fluent Forms 7 release version (7.0 or 7.0.0). Pages write it as %RELEASE_7%. */
export const RELEASE_7 = '7.0'

/** Fills the version placeholders in a page's Markdown. */
export function withVersions(src: string): string {
  return src.replaceAll('%RELEASE_7%', RELEASE_7)
}
