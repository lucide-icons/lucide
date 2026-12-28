/** Keep the first occurrence of each category, just like the metadata resolver. */
export function redundantCategoryMarkers(
  markers: string[],
  resolve: (marker: string) => string[],
): string[] {
  const inherited = new Set<string>();

  return markers.filter((marker) => {
    const categories = resolve(marker);
    const previousSize = inherited.size;
    categories.forEach((category) => inherited.add(category));
    return categories.length > 0 && inherited.size === previousSize;
  });
}
