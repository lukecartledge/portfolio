type Json = Record<string, unknown>

const isEntry = (value: unknown): boolean =>
  (value as { sys?: { type?: string } } | null)?.sys?.type === 'Entry'

/**
 * Keeps the entries linked from a Contentful entry, but not the entries linked
 * from those. Contentful resolves links in both directions (a photo holds its
 * collection, which holds the same photo), and Astro's content layer (7.4+)
 * walks every value recursively, so a loop overflows the stack.
 *
 * Assets are kept at any level. Returns a copy.
 */
export function limitLinkedEntries<T>(value: T, insideEntry = false): T {
  if (typeof value !== 'object' || value === null) return value

  const keep = (child: unknown) => !(insideEntry && isEntry(child))
  const copy = (child: unknown) => limitLinkedEntries(child, insideEntry || isEntry(child))

  if (Array.isArray(value)) return value.filter(keep).map(copy) as T

  return Object.fromEntries(
    Object.entries(value as Json)
      .filter(([, child]) => keep(child))
      .map(([key, child]) => [key, copy(child)]),
  ) as T
}
