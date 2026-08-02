/**
 * Utility functions for generating and resolving SEO-friendly, secure project URLs.
 */

export function slugify(text: string): string {
  return (text || '')
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start of text
    .replace(/-+$/, '');            // Trim - from end of text
}

/**
 * Generates a secure, SEO-optimized URL slug for a project.
 * Example: Name "Muscles Anatomy" + ID "a670a4bb-52c2-4e91-9d3e-a34ce4d29225"
 * Returns: "muscles-anatomy-a670a4bb"
 */
export function getProjectSlug(project: { id: string; name: string }): string {
  if (!project) return '';
  const cleanSlug = slugify(project.name) || 'project';
  const shortId = project.id ? project.id.split('-')[0] : '';
  return shortId ? `${cleanSlug}-${shortId}` : cleanSlug;
}

/**
 * Resolves a URL parameter (which could be a slug like "muscles-anatomy-a670a4bb" or a UUID)
 * back to the target project object from a list of user projects.
 */
export function resolveProjectFromSlug<T extends { id: string; name: string }>(
  slugOrId: string,
  projects: T[]
): T | undefined {
  if (!slugOrId || !projects || projects.length === 0) return undefined;

  const target = slugOrId.toLowerCase().trim();

  // 1. Direct exact UUID match
  const directMatch = projects.find((p) => p.id.toLowerCase() === target);
  if (directMatch) return directMatch;

  // 2. Match generated slug (e.g. "muscles-anatomy-a670a4bb")
  const slugMatch = projects.find((p) => getProjectSlug(p).toLowerCase() === target);
  if (slugMatch) return slugMatch;

  // 3. Match short ID prefix (e.g. "a670a4bb")
  const shortIdMatch = projects.find((p) => p.id.toLowerCase().startsWith(target));
  if (shortIdMatch) return shortIdMatch;

  // 4. Match slugified name alone
  const nameMatch = projects.find((p) => slugify(p.name).toLowerCase() === target);
  return nameMatch;
}
