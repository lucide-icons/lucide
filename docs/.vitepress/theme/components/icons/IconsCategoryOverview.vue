<script setup lang="ts">
import { ref, computed, watch, defineAsyncComponent, nextTick } from 'vue';
import { VirtualGrid, sectionLayout, type VirtualGridExposed } from '@grid-window/vue';
import type { IconEntity, Category } from '../../types';
import useSearch from '../../composables/useSearch';
import InputSearch from '../base/InputSearch.vue';
import useSearchInput from '../../composables/useSearchInput';
import useSearchShortcut from '../../utils/useSearchShortcut';
import StickyBar from './StickyBar.vue';
import type { CategoryRow } from '../../composables/useScrollToCategory';
import IconItem from './IconItem.vue';
import useFetchTags from '../../composables/useFetchTags';
import useFetchCategories from '../../composables/useFetchCategories';
import useScrollToCategory from '../../composables/useScrollToCategory';
import { useCategoryView } from '../../composables/useCategoryView';
import CarbonAdOverlay from './CarbonAdOverlay.vue';
import useIconDrawer from '../../composables/useIconDrawer';
import useIconSprite from '../../composables/useIconSprite';
import { SELECTED_PARAM, toHref } from '../../utils/iconDrawerUrl';
import useSearchPlaceholder from '../../utils/useSearchPlaceholder.ts';
import { INITIAL_GRID_ITEMS } from '../../utils/iconGrid';

const props = defineProps<{
  icons: IconEntity[];
  categories: Category[];
  iconCategories: Record<string, string[]>;
}>();

const { activeIconName } = useIconDrawer();
useIconSprite();
const { searchInput, searchQuery, searchQueryDebounced } = useSearchInput();
const { selectedCategory } = useCategoryView();
const isSearching = computed(() => !!searchQuery.value);

watch(searchQueryDebounced, (searchString) => {
  if (searchString !== '') {
    selectedCategory.value = '';
  }
});

const { shortcutText: kbdSearchShortcut } = useSearchShortcut(() => {
  searchInput.value?.focus();
});

function setActiveIconName(name: string) {
  activeIconName.value = name;
}

const { execute: fetchTags, data: tags, isFetching: isFetchingTags } = useFetchTags();
const {
  execute: fetchCategories,
  data: categoriesMap,
  isFetching: isFetchingCategories,
} = useFetchCategories();

const overviewEl = ref<HTMLElement | null>(null);
const virtualGrid = ref<VirtualGridExposed | null>(null);

const mappedIcons = computed(() => {
  if (tags.value == null) {
    return props.icons;
  }
  return props.icons.map((icon) => {
    const iconTags = tags.value[icon.name];
    const iconCategories = categoriesMap.value?.[icon.name] ?? [];

    return {
      ...icon,
      tags: iconTags,
      categories: iconCategories,
    };
  });
});

const searchResults = useSearch(searchQueryDebounced, mappedIcons, [
  { name: 'name', weight: 3 },
  { name: 'aliases', weight: 3 },
  { name: 'tags', weight: 2 },
]);

const categories = computed(() => {
  if (!props.categories?.length || !props.icons?.length) return [];

  return props.categories.map(({ name, title }) => {
    const categoryIcons = props.icons.filter((icon) => {
      const iconCategories = icon?.externalLibrary
        ? icon.categories
        : props.iconCategories[icon.name];

      return iconCategories?.includes(name);
    });

    const searchedCategoryIcons = isSearching
      ? categoryIcons.filter((icon) =>
          searchResults.value.some((item) => item?.name === icon?.name),
        )
      : categoryIcons;

    return {
      title,
      name,
      icons: searchedCategoryIcons,
    };
  });
});

const visibleCategories = computed(() => categories.value.filter(({ icons }) => icons.length));

// One flat list of icons with a section (the category title) before each category's first icon.
const gridIcons = computed(() => visibleCategories.value.flatMap(({ icons }) => icons));
const gridSections = computed(() => {
  let index = 0;
  return visibleCategories.value.map(({ title, name, icons }) => {
    const section = { index, title, name, class: 'gw-category' };
    index += icons.length;
    return section;
  });
});

// One row per category title, so a row's index is its section index in the grid.
const categoriesList = computed<CategoryRow[]>(() =>
  visibleCategories.value.map(({ title, name }) => ({ type: 'category', title, name })),
);
const searchPlaceholder = useSearchPlaceholder(searchQuery, searchResults);
const isSearchMetadataLoading = computed(
  () => searchQuery.value.length > 0 && !isFetchingTags && !isFetchingCategories,
);

// Scroll so the title lands just below the sticky search bar instead of under it.
async function scrollGridToSection(section: number) {
  const grid = virtualGrid.value;
  if (!grid) return;
  if (section === 0) {
    // Back to the page top like the default path; the grid's scrollTo(0) stops at its first row.
    window.scrollTo({ top: 0 });
    return;
  }
  grid.scrollToSection(section);
  await nextTick();
  requestAnimationFrame(() => {
    const name = gridSections.value[section]?.name;
    const title = overviewEl.value?.querySelector<HTMLElement>(`[data-category="${name}"]`);
    if (!title) return;
    // On narrow screens the search bar stops sticking and can be far above the viewport, so land
    // below whichever of it and VitePress' local nav still covers the top of the page.
    const covers = [
      overviewEl.value?.querySelector<HTMLElement>('.search-bar'),
      document.querySelector<HTMLElement>('.VPLocalNav'),
    ].map((el) => el?.getBoundingClientRect().bottom ?? 0);
    window.scrollBy({ top: title.getBoundingClientRect().top - Math.max(0, ...covers) });
  });
}

useScrollToCategory({
  categories,
  categoriesList,
  scrollTo: scrollGridToSection,
  searchQueryDebounced,
});

function loadSearchMetadata() {
  if (tags.value == null && !isFetchingTags.value) {
    void fetchTags();
  }
  if (categoriesMap.value == null && !isFetchingCategories.value) {
    void fetchCategories();
  }
}

watch(searchQuery, (searchString) => {
  if (searchString !== '') {
    loadSearchMetadata();
  }
});

const NoResults = defineAsyncComponent(() => import('./NoResults.vue'));
const IconDetailOverlay = defineAsyncComponent(() => import('./IconDetailOverlay.vue'));

function handleCloseDrawer() {
  setActiveIconName('');

  const url = new URL(window.location.href);
  url.pathname = '/icons/categories';
  url.searchParams.delete(SELECTED_PARAM);

  if (searchQueryDebounced.value) {
    url.searchParams.set('search', searchQueryDebounced.value);
  }

  if (selectedCategory.value) {
    url.hash = selectedCategory.value;
  }

  window.history.pushState({}, '', toHref(url));
}
</script>

<template>
  <div
    ref="overviewEl"
    class="overview-container"
    :class="{ 'icon-drawer-open': activeIconName }"
  >
    <StickyBar class="category-search">
      <InputSearch
        :placeholder="`Search ${icons.length} icons…`"
        v-model="searchQuery"
        :shortcut="kbdSearchShortcut"
        class="input-wrapper"
        ref="searchInput"
        @focus="loadSearchMetadata"
      />
    </StickyBar>
    <NoResults
      v-if="searchPlaceholder.isNoResults && !isSearchMetadataLoading"
      :searchQuery="searchPlaceholder.query"
      :isBrandSearch="searchPlaceholder.isBrand"
      @clear="searchQuery = ''"
    />
    <VirtualGrid
      v-else
      ref="virtualGrid"
      class="icons icons-gw"
      :count="gridIcons.length"
      :sections="gridSections"
      :layout="sectionLayout"
      :overscan="10"
      :initialItemCount="INITIAL_GRID_ITEMS"
    >
      <template #default="{ index }">
        <div class="icon">
          <IconItem
            :iconNode="gridIcons[index].iconNode"
            :name="gridIcons[index].name"
            :externalLibrary="gridIcons[index].externalLibrary"
            @setActiveIcon="setActiveIconName"
            :active="activeIconName === gridIcons[index].name"
            customizable
            overlayMode
          />
        </div>
      </template>
      <template #section="{ section }">
        <h2
          class="title"
          :data-category="section.name"
        >
          <a
            class="header-anchor"
            :href="`#${section.name}`"
            :aria-label="`Permalink to &quot;${section.title}&quot;`"
            >&ZeroWidthSpace;</a
          >
          {{ section.title }}
        </h2>
      </template>
    </VirtualGrid>
  </div>
  <IconDetailOverlay
    v-if="activeIconName != null"
    :iconName="activeIconName"
    @close="handleCloseDrawer"
  />

  <CarbonAdOverlay :drawerOpen="!!activeIconName" />
</template>

<style>
.icons-gw {
  display: grid;
  /* At least 6 columns: a column may shrink below 56 px to fit 6 (5 gaps of 8 px, plus 1 px of
     rounding slack), so phones get 6; wider screens still add columns of 56 px or more. */
  grid-template-columns: repeat(auto-fill, minmax(min(56px, calc((100% - 41px) / 6)), 1fr));
  gap: 8px;
  width: 100%;
}

.icons-gw .icon {
  aspect-ratio: 1/1;
  position: relative;
}

/* On phones a column can be narrower than the 56 px button, so the button fills its cell. */
@media (max-width: 767px) {
  .icons-gw .icon > .reference {
    display: block;
    height: 100%;
  }

  .icons-gw .icon .icon-button {
    display: flex;
    width: 100%;
    height: 100%;
  }
}

/* A title takes one grid row; sit it on the row's bottom edge like the row-based layout does.
   The min-height keeps the prerendered row about as tall as the measured one, so the page
   doesn't shift when the grid takes over. */
.icons-gw .gw-category {
  display: flex;
  align-items: flex-end;
  min-width: 0;
  min-height: 56px;
}

.icons-gw .gw-category .title {
  margin: 0;
  padding: 0 0 8px;
  font-size: 19px;
  font-weight: 500;
  line-height: 28px;
}
</style>

<style scoped>
.input-wrapper {
  width: 100%;
}

.search-bar.category-search {
  margin-bottom: 10px;
}

.title {
  margin-bottom: 8px;
  font-size: 19px;
  font-weight: 500;
  padding: 24px 0 8px;
}

.icons {
  margin-bottom: 8px;
}
</style>
