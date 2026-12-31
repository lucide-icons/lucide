<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';
import { useMounted } from '@vueuse/core';
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/vue';
import Icon from '@lucide/vue/src/Icon';
import { pencilLine } from '../../data/iconNodes';
import { useSketchSearch } from '../composables/useSketchSearch';
import SidebarIconCustomizer from '../components/icons/SidebarIconCustomizer.vue';
import ExternalLibrarySelect from '../components/icons/SidebarExternalLibrarySelect.vue';
import CategoryList from '../components/icons/CategoryList.vue';
import KeyboardShortcuts from '../components/icons/KeyboardShortcuts.vue';

const { page } = useData();
const { isDesktop, isDrawing } = useSketchSearch();
const isMounted = useMounted();

const customizerTitle = computed(() =>
  isMounted.value && !isDesktop.value ? 'Customizer' : 'Icon style',
);
const isOverview = computed(() => page.value.relativePath === 'icons/index.md');
const isIconsPage = computed(() => page.value?.relativePath?.startsWith?.('icons'));
</script>

<template>
  <div v-if="isIconsPage">
    <TabGroup
      v-if="isOverview"
      :selectedIndex="isDesktop && isDrawing ? 1 : 0"
      @change="isDrawing = $event === 1"
    >
      <TabList
        class="tool-tabs"
        aria-label="Icon tools"
      >
        <Tab>Customizer</Tab>
        <Tab>
          <Icon
            :iconNode="pencilLine"
            name="pencil-line"
            :size="16"
            aria-hidden="true"
          />
          Draw
        </Tab>
      </TabList>
      <TabPanels>
        <TabPanel :unmount="false">
          <SidebarIconCustomizer>{{ customizerTitle }}</SidebarIconCustomizer>
        </TabPanel>
        <TabPanel :unmount="false">
          <div id="sidebar-sketch" />
        </TabPanel>
      </TabPanels>
    </TabGroup>
    <SidebarIconCustomizer v-else />
    <ExternalLibrarySelect />
    <CategoryList />
    <KeyboardShortcuts />
  </div>
</template>

<style scoped>
.tool-tabs {
  display: none;
  gap: 16px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.tool-tabs button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex: 1;
  padding: 6px 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
  font-weight: 500;
  border-bottom: 2px solid transparent;
}

.tool-tabs button:focus:not(:focus-visible) {
  outline: none;
}

.tool-tabs button:focus-visible {
  outline: 2px solid var(--vp-c-brand);
  outline-offset: 2px;
  border-radius: 4px;
}

.tool-tabs button:hover,
.tool-tabs button[aria-selected='true'] {
  color: var(--vp-c-text-1);
}

.tool-tabs button[aria-selected='true'] {
  border-color: var(--vp-c-brand);
}

#sidebar-sketch {
  margin-bottom: 24px;
}

@media (min-width: 60rem) {
  .tool-tabs {
    display: flex;
  }
}
</style>
