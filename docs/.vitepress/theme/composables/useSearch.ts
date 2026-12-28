import Fuse, { type FuseOptionKeyObject } from 'fuse.js';
import { computed, type Ref } from 'vue';

const useSearch = <T extends { name: string }>(
  query: Ref<string>,
  collection: Ref<T[]>,
  keys: FuseOptionKeyObject<T>[] = [],
) => {
  const index = computed(
    () =>
      new Fuse(collection.value, {
        threshold: 0.2,
        useExtendedSearch: true,
        keys,
      }),
  );

  const results = computed(() => {
    if (query.value) {
      const matches = index.value
        .search({ $and: query.value.split(' ').filter((t) => !!t) })
        .map((result) => result.item);

      const name = query.value.trim().toLowerCase();
      const exactIndex = matches.findIndex((icon) => icon.name === name);
      if (exactIndex > 0) {
        const [exactMatch] = matches.splice(exactIndex, 1);
        matches.unshift(exactMatch);
      }

      return matches;
    }

    return collection.value;
  });

  return results;
};

export default useSearch;
