<script setup lang="ts">
import { ref, shallowRef, computed, defineAsyncComponent, onMounted, watch } from 'vue';
import type { IconEntity } from '../../types';
import { useElementSize, useEventListener, useMediaQuery, useVirtualList } from '@vueuse/core';
import { useRoute } from 'vitepress';
import IconGrid from './IconGrid.vue';
import Select from '../base/Select.vue';
import InputSearch from '../base/InputSearch.vue';
import useSearch from '../../composables/useSearch';
import useSearchInput from '../../composables/useSearchInput';
import useSearchShortcut from '../../utils/useSearchShortcut';
import StickyBar from './StickyBar.vue';
import useFetchTags from '../../composables/useFetchTags';
import useFetchCategories from '../../composables/useFetchCategories';
import chunkArray from '../../utils/chunkArray';
import CarbonAdOverlay from './CarbonAdOverlay.vue';
import useSearchPlaceholder from '../../utils/useSearchPlaceholder.ts';
import Icon from '@lucide/vue/src/Icon';
import { listSortDescending, pencilLine } from '~/.vitepress/data/iconNodes';
import { track, trackDebounced } from '../../utils/openpanel';
import { setLibraryParams } from '../../composables/useExternalLibs';

const ICON_SIZE = 56;
const ICON_GRID_GAP = 8;
const SORTING = [
  {
    name: 'Popularity',
    value: 'popularity',
  },
  {
    name: 'Release date',
    value: 'release-date',
  },
  {
    name: 'Name',
    value: 'name',
  },
];

const initialGridItems = computed(() => {
  if (containerWidth.value === 0) return 120;

  const itemsPerRow = columnSize.value || 10;
  const visibleRows = Math.ceil(window.innerHeight / (ICON_SIZE + ICON_GRID_GAP));

  return Math.min(itemsPerRow * (visibleRows + 2), 200);
});

const props = defineProps<{
  icons: IconEntity[];
}>();

const activeIconName = ref(null);
const selectedSort = ref(SORTING[0]);
const isNarrowScreen = useMediaQuery('(max-width: 26rem)');
const sketchButton = ref<HTMLButtonElement>();
const isSketchSearchOpen = ref(false);
const sketchMatches = shallowRef<IconEntity[]>([]);
const IconSketchSearch = defineAsyncComponent(() => import('./IconSketchSearch.vue'));

const { execute: fetchTags, data: tags, isFetching: isFetchingTags } = useFetchTags();
const {
  execute: fetchCategories,
  data: categories,
  isFetching: isFetchingCategories,
} = useFetchCategories();

const overviewEl = ref<HTMLElement | null>(null);
const { width: containerWidth } = useElementSize(overviewEl);
const sketchResultsEl = ref<HTMLElement | null>(null);
const { width: sketchResultsWidth } = useElementSize(sketchResultsEl);

const columnSize = computed(() => {
  return Math.floor(containerWidth.value / (ICON_SIZE + ICON_GRID_GAP));
});

const sortedIcons = computed(() => {
  switch (selectedSort.value.value) {
    case 'popularity':
      return [...props.icons].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    case 'release-date':
      return [...props.icons].sort((a, b) => {
        if (a.awaitingRelease !== b.awaitingRelease) return a.awaitingRelease ? -1 : 1;

        const aDate = a.createdRelease?.date ? new Date(a.createdRelease.date).getTime() : 0;
        const bDate = b.createdRelease?.date ? new Date(b.createdRelease.date).getTime() : 0;
        return bDate - aDate;
      });
    case 'name':
      return [...props.icons].sort((a, b) => a.name.localeCompare(b.name));
    default:
      return props.icons;
  }
});

const mappedIcons = computed(() => {
  if (tags.value == null) {
    return sortedIcons.value;
  }

  if (categories.value == null) {
    return sortedIcons.value;
  }

  return sortedIcons.value.map((icon) => {
    const iconTags = tags.value[icon.name];
    const iconCategories = categories.value[icon.name] ?? [];

    return {
      ...icon,
      tags: iconTags,
      categories: iconCategories,
    };
  });
});

const { searchInput, searchQuery, searchQueryDebounced } = useSearchInput();

const { shortcutText: kbdSearchShortcut } = useSearchShortcut(() => {
  searchInput.value?.focus();
});

const searchResults = useSearch(searchQueryDebounced, mappedIcons, [
  { name: 'name', weight: 3 },
  { name: 'aliases', weight: 8 },
  { name: 'tags', weight: 2 },
  { name: 'categories', weight: 1 },
]);

const searchPlaceholder = useSearchPlaceholder(searchQuery, searchResults);
const isSearchMetadataLoading = computed(
  () => searchQuery.value.length > 0 && !isFetchingTags && !isFetchingCategories,
);

const chunkedIcons = computed(() => {
  return chunkArray(searchResults.value, columnSize.value);
});

const { list, containerProps, wrapperProps, scrollTo } = useVirtualList(chunkedIcons, {
  itemHeight: ICON_SIZE + ICON_GRID_GAP,
  overscan: 10,
});

onMounted(() => {
  containerProps.ref.value = document.documentElement;
  useEventListener(window, 'scroll', containerProps.onScroll);

  // Check if we should focus the search input from URL parameter
  const route = useRoute();
  if (route.data?.relativePath && window.location.search.includes('focus')) {
    searchInput.value?.focus();
  }
});

function setActiveIconName(name: string) {
  activeIconName.value = name;
}

function closeSketchSearch() {
  isSketchSearchOpen.value = false;
  sketchMatches.value = [];
}

function toggleSketchSearch() {
  if (isSketchSearchOpen.value) {
    closeSketchSearch();
    return;
  }

  isSketchSearchOpen.value = true;
  scrollTo(0);
}

function dismissSketchSearch() {
  closeSketchSearch();
  sketchButton.value?.focus();
}

function loadSearchMetadata() {
  if (tags.value == null && !isFetchingTags.value) {
    void fetchTags();
  }
  if (categories.value == null && !isFetchingCategories.value) {
    void fetchCategories();
  }
}

watch(searchQuery, (searchString) => {
  closeSketchSearch();

  if (searchString !== '') {
    loadSearchMetadata();
  }
});

const NoResults = defineAsyncComponent(() => import('./NoResults.vue'));

const IconDetailOverlay = defineAsyncComponent(() => import('./IconDetailOverlay.vue'));

watch(searchQueryDebounced, () => {
  scrollTo(0);
});

let hasStartedSearching = false;

watch(searchQueryDebounced, (query) => {
  if (query === '') return;

  if (!hasStartedSearching) {
    hasStartedSearching = true;
    track('icons_search_start');
  }

  trackDebounced('icons_search', 'icons_search', { query, results: searchResults.value.length });
});

// Debounced so only the query the visitor settles on is tracked, not every keystroke.
watch(searchPlaceholder, ({ isNoResults, isBrand }) => {
  const query = searchQueryDebounced.value;
  if (!isNoResults || isSearchMetadataLoading.value || !query) return;

  trackDebounced('icons_search_no_results', 'icons_search_no_results', { query, isBrand });
});

watch(selectedSort, (sort) => {
  track('icons_sort_change', { sort: sort.value });
});

function handleCloseDrawer() {
  setActiveIconName('');

  const url = new URL(window.location.href);
  url.pathname = '/icons/';

  if (searchQueryDebounced.value) {
    url.searchParams.set('search', searchQueryDebounced.value);
  }

  setLibraryParams(url);

  window.history.pushState({}, '', url);
}

const navigationColumns = computed(() =>
  isSketchSearchOpen.value
    ? Math.max(
        1,
        Math.floor((sketchResultsWidth.value + ICON_GRID_GAP) / (ICON_SIZE + ICON_GRID_GAP)),
      )
    : columnSize.value,
);

const ARROW_STEPS = {
  ArrowLeft: () => -1,
  ArrowRight: () => 1,
  ArrowUp: () => -navigationColumns.value,
  ArrowDown: () => navigationColumns.value,
};

// Arrow keys move through the search results: from the search field down into the grid, then
// between the icons. The grid shows `columnSize` icons per row, so up and down skip a whole row.
function handleArrowKeys(event: KeyboardEvent) {
  const step = ARROW_STEPS[event.key]?.();
  if (step === undefined || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return;

  const iconButtons = Array.from(
    overviewEl.value?.querySelectorAll<HTMLElement>('.icons .icon-button') ?? [],
  );
  const target = event.target as HTMLElement;
  const fromSearch = target.tagName === 'INPUT' && target.closest('.input-wrapper') !== null;

  let next: HTMLElement | undefined;
  if (fromSearch) {
    if (event.key !== 'ArrowDown') return;
    next = iconButtons[0];
  } else {
    const index = iconButtons.indexOf(target);
    if (index === -1) return;
    next = iconButtons[index + step];
  }

  if (next) {
    event.preventDefault();
    next.focus();
    next.scrollIntoView({ block: 'nearest' });
  }
}
</script>

<template>
  <div
    ref="overviewEl"
    class="overview-container"
    :class="{ 'icon-drawer-open': activeIconName }"
    @keydown="handleArrowKeys"
  >
    <StickyBar>
      <div class="overview-search-input">
        <InputSearch
          :placeholder="isNarrowScreen ? 'Search icons…' : `Search ${icons.length} icons…`"
          v-model="searchQuery"
          ref="searchInput"
          :shortcut="kbdSearchShortcut"
          @focus="loadSearchMetadata"
        />
      </div>

      <button
        ref="sketchButton"
        type="button"
        class="sketch-button"
        :aria-expanded="isSketchSearchOpen"
        :aria-controls="isSketchSearchOpen ? 'icon-sketch-search' : undefined"
        aria-label="Draw to search"
        title="Draw to search"
        @click="toggleSketchSearch"
      >
        <Icon
          :iconNode="pencilLine"
          name="pencil-line"
          aria-hidden="true"
        />
        <span>Draw</span>
      </button>

      <Select
        v-if="!isSketchSearchOpen"
        id="sort-select"
        :items="SORTING"
        v-model="selectedSort"
      >
        <template #start-icon>
          <Icon
            :iconNode="listSortDescending"
            name="list-sort-descending"
            class="chevron-icon"
            aria-hidden="true"
          />
        </template>
      </Select>
    </StickyBar>
    <div
      v-if="isSketchSearchOpen"
      class="sketch-layout"
      id="icon-sketch-search"
    >
      <IconSketchSearch
        :icons="icons"
        @matches="sketchMatches = $event"
        @keydown.esc.stop="dismissSketchSearch"
      />
      <div
        v-if="sketchMatches.length"
        ref="sketchResultsEl"
        role="region"
        aria-label="Sketch matches"
      >
        <IconGrid
          :icons="sketchMatches"
          :activeIcon="activeIconName"
          overlayMode
          @setActiveIcon="setActiveIconName"
        />
      </div>
    </div>
    <NoResults
      v-else-if="searchPlaceholder.isNoResults && !isSearchMetadataLoading"
      :searchQuery="searchPlaceholder.query"
      :isBrandSearch="searchPlaceholder.isBrand"
      @clear="searchQuery = ''"
    />
    <IconGrid
      v-else-if="list.length === 0"
      overlayMode
      :icons="searchResults.slice(0, initialGridItems)"
      :activeIcon="activeIconName"
      @setActiveIcon="setActiveIconName"
    />
    <div
      v-bind="wrapperProps"
      class="icon"
      v-else
    >
      <IconGrid
        v-for="{ index, data: icons } in list"
        :key="index"
        overlayMode
        :icons="icons"
        :activeIcon="activeIconName"
        @setActiveIcon="setActiveIconName"
      />
    </div>
  </div>

  <IconDetailOverlay
    :iconName="activeIconName"
    @close="handleCloseDrawer"
  />

  <CarbonAdOverlay :drawerOpen="!!activeIconName" />
</template>

<style>
.icons {
  margin-bottom: 8px;
}

.icon {
  aspect-ratio: 1/1;
}

.input-wrapper {
  width: 100%;
  /* view-transition-name: icons-search-box; */
}

.overview-search-input {
  flex: 1;
  min-width: 0;
}

.sketch-layout {
  display: grid;
  align-items: start;
  gap: 16px;
}

@media (hover: none) {
  .overview-search-input .input.has-shortcut {
    padding-right: 12px;
  }

  .overview-search-input:has(.clear-button) .input {
    padding-right: 52px;
  }
}

@media (min-width: 40rem) {
  .sketch-layout {
    grid-template-columns: minmax(0, 264px) minmax(0, 1fr);
  }
}
</style>
