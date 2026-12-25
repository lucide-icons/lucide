<script setup lang="ts">
import {
  ref,
  shallowRef,
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  watch,
} from 'vue';
import type { IconEntity } from '../../types';
import { useElementSize, useEventListener, useMediaQuery, useVirtualList } from '@vueuse/core';
import { useRoute } from 'vitepress';
import IconGrid from './IconGrid.vue';
import Select from '../base/Select.vue';
import InputSearch from '../base/InputSearch.vue';
import useSearch from '../../composables/useSearch';
import { useSketchSearch } from '../../composables/useSketchSearch';
import useSearchInput from '../../composables/useSearchInput';
import useSearchShortcut from '../../utils/useSearchShortcut';
import StickyBar from './StickyBar.vue';
import useFetchTags from '../../composables/useFetchTags';
import useFetchCategories from '../../composables/useFetchCategories';
import chunkArray from '../../utils/chunkArray';
import CarbonAdOverlay from './CarbonAdOverlay.vue';
import useIconDrawer from '../../composables/useIconDrawer';
import { SELECTED_PARAM, toHref } from '../../utils/iconDrawerUrl';
import useSearchPlaceholder from '../../utils/useSearchPlaceholder.ts';
import Icon from '@lucide/vue/src/Icon';
import { listSortDescending, pencilLine, x } from '~/.vitepress/data/iconNodes';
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

const { activeIconName } = useIconDrawer();
const selectedSort = ref(SORTING[0]);
const isNarrowScreen = useMediaQuery('(max-width: 26rem)');
const sketchButton = ref<HTMLButtonElement>();
const { isDesktop, isDrawing } = useSketchSearch();
const sketchMatches = shallowRef<IconEntity[]>([]);
const IconSketchSearch = defineAsyncComponent(() => import('./IconSketchSearch.vue'));

const sketch = ref<InstanceType<typeof IconSketchSearch>>();
const hasSketch = computed(() => !!sketch.value?.paths.length);
const showInlineSketch = computed(() => !isDesktop.value && (isDrawing.value || hasSketch.value));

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

const matchingIconNodes = computed(() => new Set(searchResults.value.map((icon) => icon.iconNode)));
const filteredSketchMatches = computed(() => {
  if (!searchQueryDebounced.value) return sketchMatches.value;

  return sketchMatches.value.filter((icon) => matchingIconNodes.value.has(icon.iconNode));
});

const inputPlaceholder = computed(() => {
  if (hasSketch.value) return isNarrowScreen.value ? 'Filter matches…' : 'Filter sketch matches…';

  return isNarrowScreen.value ? 'Search icons…' : `Search ${props.icons.length} icons…`;
});

const searchPlaceholder = useSearchPlaceholder(searchQuery, searchResults);
const isSearchMetadataLoading = computed(() => isFetchingTags.value || isFetchingCategories.value);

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

onUnmounted(() => {
  isDrawing.value = false;
});

function setActiveIconName(name: string) {
  activeIconName.value = name;
}

function clearTextSearch() {
  searchQuery.value = '';
  searchInput.value?.focus();
}

function closeSketchSearch() {
  isDrawing.value = false;
  sketch.value?.clearSketch();
}

function toggleSketchSearch() {
  if (showInlineSketch.value) {
    closeSketchSearch();
    return;
  }

  isDrawing.value = true;
  scrollTo(0);
}

function dismissSketchSearch() {
  closeSketchSearch();

  if (isDesktop.value) {
    searchInput.value?.focus();
  } else {
    sketchButton.value?.focus();
  }
}

function loadSearchMetadata() {
  if (tags.value == null && !isFetchingTags.value) {
    void fetchTags();
  }
  if (categories.value == null && !isFetchingCategories.value) {
    void fetchCategories();
  }
}

watch(hasSketch, (active) => {
  if (active) {
    scrollTo(0);
  }
});

watch(searchQuery, (searchString) => {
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
  url.searchParams.delete(SELECTED_PARAM);

  if (searchQueryDebounced.value) {
    url.searchParams.set('search', searchQueryDebounced.value);
  }

  setLibraryParams(url);

  window.history.pushState({}, '', toHref(url));
}

const navigationColumns = computed(() =>
  sketchMatches.value.length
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
          :placeholder="inputPlaceholder"
          v-model="searchQuery"
          ref="searchInput"
          :shortcut="kbdSearchShortcut"
          @focus="loadSearchMetadata"
        />
        <button
          v-if="isDesktop && hasSketch"
          type="button"
          class="sketch-preview"
          aria-label="Clear sketch search"
          title="Clear sketch search"
          @click="dismissSketchSearch"
        >
          <svg
            viewBox="0 0 240 240"
            width="24"
            height="24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="16"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              v-for="(path, index) in sketch?.paths"
              :key="index"
              :d="path"
            />
          </svg>
          <Icon
            :iconNode="x"
            name="x"
            :size="14"
            aria-hidden="true"
          />
        </button>
      </div>

      <button
        ref="sketchButton"
        type="button"
        class="sketch-button"
        :aria-expanded="showInlineSketch"
        :aria-controls="showInlineSketch ? 'icon-sketch-search' : undefined"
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
        v-if="!showInlineSketch && !hasSketch"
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
      v-if="isDrawing || hasSketch"
      :class="{ 'sketch-layout': showInlineSketch }"
    >
      <Teleport
        to="#sidebar-sketch"
        :disabled="!isDesktop"
      >
        <IconSketchSearch
          id="icon-sketch-search"
          ref="sketch"
          :icons="icons"
          @matches="sketchMatches = $event"
          @keydown.esc.stop="dismissSketchSearch"
        />
      </Teleport>
      <div
        v-if="sketchMatches.length"
        ref="sketchResultsEl"
        role="region"
        aria-label="Sketch matches"
      >
        <IconGrid
          v-if="filteredSketchMatches.length"
          :icons="filteredSketchMatches"
          :activeIcon="activeIconName"
          overlayMode
          @setActiveIcon="setActiveIconName"
        />
        <p
          v-else-if="!isSearchMetadataLoading"
          class="no-sketch-matches"
          role="status"
        >
          No sketch matches for “{{ searchQueryDebounced }}”.
          <button
            type="button"
            @click="clearTextSearch"
          >
            Clear text
          </button>
        </p>
      </div>
    </div>
    <template v-if="!sketchMatches.length && (!showInlineSketch || searchQueryDebounced)">
      <NoResults
        v-if="searchPlaceholder.isNoResults && !isSearchMetadataLoading"
        :searchQuery="searchPlaceholder.query"
        :isBrandSearch="searchPlaceholder.isBrand"
        @clear="clearTextSearch"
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
    </template>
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
  position: relative;
  flex: 1;
  min-width: 0;
}

.sketch-preview {
  position: absolute;
  top: 8px;
  left: 48px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
}

.sketch-preview:hover,
.sketch-preview:focus-visible {
  border-color: var(--vp-c-brand);
}

.overview-search-input:has(.sketch-preview) .input {
  padding-left: 118px;
}

.sketch-layout {
  display: grid;
  align-items: start;
  gap: 16px;
  margin-bottom: 16px;
}

.no-sketch-matches {
  text-align: center;
  overflow-wrap: anywhere;
  color: var(--vp-c-text-2);
}

.no-sketch-matches button {
  color: var(--vp-c-brand-1);
  font-weight: 500;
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
