<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { useDebounce, useFetch } from '@vueuse/core';
import Icon from '@lucide/vue/src/Icon';
import {
  arrowDownUp,
  chevronDown,
  info,
  panelLeft,
  search,
  slidersHorizontal,
  x,
} from '../../../data/iconNodes';
import type { IconNode } from '../../types';
import useFetchTags from '../../composables/useFetchTags';
import useSearch from '../../composables/useSearch';
import getBaseUrl from '../../utils/getBaseUrl';
import { data as release } from '../home/HomeHeroInfoBefore.data';
import FigmaCustomizer from './FigmaCustomizer.vue';
import { data, type NamedIcon } from './figma.data';
import './figma.css';

const MAX_RESULTS = 96;
const TOAST_DURATION = 1600;

// The full set is only downloaded once someone starts searching.
const {
  execute: fetchIconNodes,
  data: allIconNodes,
  error: iconNodesError,
} = useFetch<Record<string, IconNode>>(`${getBaseUrl()}/api/icon-nodes`, {
  immediate: false,
}).json();
const { execute: fetchTags, data: allTags } = useFetchTags();

let isSearchLoaded = false;
function loadSearch() {
  if (isSearchLoaded) return;
  isSearchLoaded = true;
  fetchIconNodes();
  fetchTags();
}

const bundledIcons = [
  ...new Map(
    data.pluginCategories.flatMap(({ icons }) => icons).map((icon) => [icon.name, icon]),
  ).values(),
];

const searchableIcons = computed(() => {
  const icons: NamedIcon[] = allIconNodes.value
    ? Object.entries(allIconNodes.value as Record<string, IconNode>).map(([name, iconNode]) => ({
        name,
        iconNode,
      }))
    : bundledIcons;

  return icons.map((icon) => ({ ...icon, tags: allTags.value?.[icon.name] ?? [] }));
});

const query = ref('');
const debouncedQuery = useDebounce(query, 150);
const matches = useSearch(debouncedQuery, searchableIcons, [
  { name: 'name', weight: 3 },
  { name: 'tags', weight: 2 },
]);

/** Icons named after the whole query first, then icons with every term in their name, then the rest. */
const rankedMatches = computed(() => {
  const terms = debouncedQuery.value
    .toLowerCase()
    .split(/[\s-]+/)
    .filter(Boolean);
  const fullName = terms.join('-');
  const rank = ({ name }: NamedIcon) => {
    if (name === fullName) return 0;
    return terms.every((term) => name.includes(term)) ? 1 : 2;
  };

  return [...matches.value].sort((a, b) => rank(a) - rank(b));
});

const isSearching = computed(() => debouncedQuery.value.trim() !== '');
const isLoading = computed(() => !allIconNodes.value && !iconNodesError.value);

const sections = computed(() =>
  isSearching.value
    ? [{ title: 'Best matches', icons: rankedMatches.value.slice(0, MAX_RESULTS) }]
    : data.pluginCategories,
);

// Inserted icons land at the start of the canvas, where they stay in view next to the plugin.
const insertedIcons = ref<(NamedIcon & { id: number })[]>([]);
const canvasIcons = computed(() =>
  data.canvasIcons.slice(0, data.canvasIcons.length - insertedIcons.value.length),
);

const toast = ref('');
const isToastVisible = ref(false);
let toastTimer: ReturnType<typeof setTimeout> | undefined;
let nextId = 0;

function insertIcon({ name, iconNode }: NamedIcon) {
  insertedIcons.value = [{ id: nextId++, name, iconNode }, ...insertedIcons.value].slice(
    0,
    MAX_RESULTS,
  );

  toast.value = `Inserted ${name}`;
  isToastVisible.value = true;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    isToastVisible.value = false;
  }, TOAST_DURATION);
}

onBeforeUnmount(() => clearTimeout(toastTimer));
</script>

<template>
  <div
    class="preview"
    role="group"
    aria-label="Interactive preview of the plugin"
  >
    <div
      class="canvas"
      aria-hidden="true"
    >
      <div class="frame-label">Icons</div>
      <div class="frame">
        <Icon
          v-for="(icon, index) in insertedIcons"
          :key="icon.id"
          :iconNode="icon.iconNode"
          :name="icon.name"
          class="canvas-icon"
          :class="{ selected: index === 0 }"
        />
        <Icon
          v-for="icon in canvasIcons"
          :key="icon.name"
          :iconNode="icon.iconNode"
          :name="icon.name"
          class="canvas-icon"
        />
      </div>
    </div>

    <div class="figma-ui plugin">
      <div class="header">
        <span class="logo">
          <img
            src="/logo.light.svg"
            alt=""
            width="12"
            height="12"
          />
        </span>
        Lucide Icons
        <Icon
          :iconNode="x"
          name="x"
          :size="16"
          class="close"
        />
      </div>

      <div class="columns">
        <!-- Only for show here, the working one is further down the page. -->
        <FigmaCustomizer
          class="customizer"
          inert
        />

        <div class="browser">
          <div class="figma-ui-toolbar">
            <Icon
              :iconNode="panelLeft"
              name="panel-left"
              :size="16"
              class="panel-toggle"
            />
            <label class="figma-ui-field search">
              <Icon
                :iconNode="search"
                name="search"
                :size="12"
              />
              <input
                v-model="query"
                type="search"
                :placeholder="`Search ${data.iconsCount} icons`"
                aria-label="Search icons"
                autocomplete="off"
                @focus="loadSearch"
                @input="loadSearch"
              />
            </label>
            <span
              class="figma-ui-sort"
              aria-hidden="true"
            >
              <Icon
                :iconNode="arrowDownUp"
                name="arrow-down-up"
                :size="12"
              />
              <span class="sort-label">Relevance</span>
              <Icon
                :iconNode="chevronDown"
                name="chevron-down"
                :size="12"
              />
            </span>
          </div>

          <div class="results">
            <div
              v-for="section in sections"
              :key="section.title"
              class="figma-ui-grid section"
            >
              <div class="figma-ui-heading">{{ section.title }}</div>
              <!-- Out of the tab order, so keyboard users don't have to pass every icon of a demo. -->
              <button
                v-for="icon in section.icons"
                :key="icon.name"
                type="button"
                tabindex="-1"
                class="figma-ui-icon"
                :title="icon.name"
                :aria-label="`Insert ${icon.name}`"
                @click="insertIcon(icon)"
              >
                <Icon
                  :iconNode="icon.iconNode"
                  :name="icon.name"
                />
              </button>
              <p
                v-if="section.icons.length === 0"
                class="empty"
              >
                {{ isLoading ? 'Searching…' : `No icons found for “${debouncedQuery}”` }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="footer">
        <span class="version">
          <template v-if="release.version">
            <Icon
              :iconNode="info"
              name="info"
              :size="12"
            />
            v{{ release.version }}
          </template>
        </span>
        <Icon
          :iconNode="slidersHorizontal"
          name="sliders-horizontal"
          :size="16"
        />
      </div>
    </div>

    <div
      class="toast"
      :class="{ visible: isToastVisible }"
      role="status"
    >
      {{ toast }}
    </div>
  </div>
</template>

<style scoped>
/* Shorter than its content, which runs on behind the bottom edge of the hero. */
.preview {
  position: relative;
  height: 460px;
}

/* The frame's size container. */
.canvas {
  container-type: inline-size;
  margin-right: 60px;
}

.frame-label {
  height: 22px;
  font-size: 10px;
  line-height: 16px;
  color: var(--vp-c-text-2);
}

/* A scaled copy of the "Icons overview" frame in the Lucide Figma file: 24px icons with 24px gaps,
   48px padding and a 24px corner radius. So everything is a multiple of the icon size, and that
   follows from the width: n icons, n - 1 gaps and 4 for the padding. */
.frame {
  --columns: 8;
  --unit: calc(100cqw / (2 * var(--columns) + 3));

  display: grid;
  grid-template-columns: repeat(var(--columns), var(--unit));
  gap: var(--unit);
  align-content: start;
  height: 700px;
  overflow: hidden;
  padding: calc(2 * var(--unit));
  border-radius: var(--unit) var(--unit) 0 0;
  background-color: #f7f7ed;
  box-shadow: 0 0 0 1px rgb(0 0 0 / 0.06);
  color: #1b1b1f;
}

.canvas-icon {
  width: var(--unit);
  height: var(--unit);
}

.canvas-icon.selected {
  outline: 1.5px solid #0d99ff;
  outline-offset: 3px;
  border-radius: 1px;
  animation: pop 0.25s ease-out;
}

@keyframes pop {
  from {
    transform: scale(0.5);
    opacity: 0;
  }
}

.plugin {
  position: absolute;
  top: 112px;
  right: 0;
  display: flex;
  flex-direction: column;
  width: min(300px, 100%);
  height: 560px;
  border-radius: 14px;
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.18);
}

html.dark .plugin {
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.4);
}

.header {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  height: 39px;
  padding: 0 15px 0 16px;
  border-bottom: 1px solid var(--figma-ui-border);
  font-weight: 600;
}

.logo {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 3px;
  background-color: #fff;
}

.close {
  margin-left: auto;
}

.columns {
  display: flex;
  flex: 1;
  min-height: 0;
}

.customizer {
  display: none;
  flex: none;
  width: 200px;
  border-right: 1px solid var(--figma-ui-border);
}

.browser {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.panel-toggle {
  flex: none;
  margin: 0 4px;
}

.search {
  flex: 1;
}

/* iOS zooms in on inputs with a font size below 16px, so it is scaled down instead. */
.search input {
  flex: none;
  width: calc((100% - 18px) / 0.6875);
  font-size: 16px;
  transform: scale(0.6875);
  transform-origin: left;
}

.sort-label {
  overflow: hidden;
  max-width: 28px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.results {
  flex: 1;
  overflow-y: auto;
  /* Room to scroll the last rows out of the fade at the bottom of the hero. */
  padding: 8px 8px 200px;
  scrollbar-width: none;
}

.section {
  justify-content: center;
}

.section + .section {
  margin-top: 8px;
}

.empty {
  grid-column: 1 / -1;
  margin: 0;
  padding: 24px 10px;
  text-align: center;
  color: var(--figma-ui-text-2);
}

.footer {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  height: 32px;
  padding: 0 12px 0 14px;
  border-top: 1px solid var(--figma-ui-border);
  color: var(--figma-ui-text-2);
}

.version {
  display: flex;
  align-items: center;
  gap: 6px;
}

.toast {
  position: absolute;
  top: 72px;
  right: 0;
  padding: 6px 12px;
  border-radius: 6px;
  background-color: #1e1e1e;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.3);
  font-size: 12px;
  line-height: 18px;
  color: #fff;
  opacity: 0;
  transition: opacity 0.2s;
  pointer-events: none;
}

.toast.visible {
  opacity: 1;
}

@media (min-width: 30rem) {
  .frame {
    --columns: 14;
  }
}

@media (min-width: 45rem) {
  .frame {
    --columns: 22;
  }

  .preview {
    height: 560px;
  }

  .canvas {
    width: 86%;
    margin-right: 0;
  }

  .plugin {
    top: 146px;
    width: 606px;
    height: 590px;
    border-radius: 16px;
  }

  .customizer {
    display: block;
  }

  .panel-toggle {
    display: none;
  }

  .sort-label {
    max-width: none;
  }

  .toast {
    top: 106px;
  }
}
</style>
