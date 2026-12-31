// Icons rendered on the server and in the first client render, before the grid has measured itself.
export const INITIAL_GRID_ITEMS = 120;

export const sortByPopularity = <T extends { popularity?: number }>(icons: T[]) =>
  [...icons].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
