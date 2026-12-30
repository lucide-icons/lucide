<script setup lang="ts">
import VPButton from 'vitepress/dist/client/theme-default/components/VPButton.vue';
import Icon from '@lucide/vue/src/Icon';
import {
  bell,
  bookmark,
  calendar,
  camera,
  cloud,
  coffee,
  compass,
  feather,
  gift,
  globe,
  heart,
  house,
  key,
  layers,
  leaf,
  lock,
  mail,
  mapPin,
  moon,
  refreshCw,
  search,
} from '../../../data/iconNodes';
import { data as release } from '../home/HomeHeroInfoBefore.data';
import FigmaPanel from './FigmaPanel.vue';
import FigmaPill from './FigmaPill.vue';
import FigmaStory from './FigmaStory.vue';
import { data } from './figma.data';
import { FIGMA_FILE_URL } from './links';

const assets = [
  { name: 'bell', iconNode: bell },
  { name: 'bookmark', iconNode: bookmark },
  { name: 'calendar', iconNode: calendar },
  { name: 'camera', iconNode: camera },
  { name: 'cloud', iconNode: cloud },
  { name: 'coffee', iconNode: coffee },
  { name: 'compass', iconNode: compass },
  { name: 'feather', iconNode: feather },
  { name: 'gift', iconNode: gift },
  { name: 'globe', iconNode: globe },
  { name: 'heart', iconNode: heart },
  { name: 'house', iconNode: house },
  { name: 'key', iconNode: key },
  { name: 'leaf', iconNode: leaf },
  { name: 'lock', iconNode: lock },
  { name: 'mail', iconNode: mail },
  { name: 'map-pin', iconNode: mapPin },
  { name: 'moon', iconNode: moon },
];
</script>

<template>
  <section
    id="file"
    class="library"
  >
    <div class="inner">
      <FigmaStory
        flip
        title="The Lucide Figma library"
        description="Prefer components? Our Figma file has every Lucide icon as a component, ready to publish as a library for your team. Swap icons from the instance menu and search them in the Assets panel."
        :features="[
          'Updated automatically with every Lucide release',
          'Same names as the code packages, so design and code match',
          '24 px grid, 2 px stroke, exactly like the SVGs',
        ]"
      >
        <template #before><FigmaPill class="pill">Figma file</FigmaPill></template>

        <VPButton
          v-if="FIGMA_FILE_URL"
          class="get-file"
          :href="FIGMA_FILE_URL"
          text="Get the Figma file"
        />

        <template #visual>
          <FigmaPanel
            class="visual"
            aria-hidden="true"
          >
            <div class="assets">
              <div class="assets-header">
                Assets
                <span
                  v-if="release.version"
                  class="version"
                  >v{{ release.version }}</span
                >
              </div>
              <div class="assets-search">
                <Icon
                  :iconNode="search"
                  name="search"
                  :size="16"
                />
                Search Lucide Icons
              </div>
              <div class="assets-library">
                <Icon
                  :iconNode="layers"
                  name="layers"
                  :size="16"
                />
                Lucide Icons
                <span class="count">{{ data.iconsCount.toLocaleString('en-US') }} components</span>
              </div>
              <div class="assets-grid">
                <span
                  v-for="asset in assets"
                  :key="asset.name"
                  class="asset"
                >
                  <Icon
                    :iconNode="asset.iconNode"
                    :name="asset.name"
                    :size="20"
                  />
                </span>
              </div>
            </div>
            <div
              v-if="release.version"
              class="synced"
            >
              <Icon
                :iconNode="refreshCw"
                name="refresh-cw"
                :size="16"
              />
              Synced with Lucide {{ release.version }}
            </div>
          </FigmaPanel>
        </template>
      </FigmaStory>
    </div>
  </section>
</template>

<style scoped>
.library {
  padding: 44px 0;
  scroll-margin-top: var(--vp-nav-height);
}

.inner {
  max-width: 1152px;
  margin: 0 auto;
  padding: 0 24px;
}

.pill {
  margin-bottom: 16px;
}

.get-file {
  --vp-button-brand-bg: var(--vp-c-brand-5);
  --vp-button-brand-hover-bg: var(--vp-c-brand-4);
  --vp-button-brand-active-bg: var(--vp-c-brand-5);

  height: 44px;
  margin-top: 24px;
  border-radius: 22px;
}

.visual {
  gap: 14px;
}

.assets {
  --assets-border: #e6e6e6;
  --assets-dim: #757575;

  overflow: hidden;
  border: 1px solid var(--assets-border);
  border-radius: 10px;
  background-color: #fff;
  font-size: 13px;
  line-height: 21px;
}

html.dark .assets {
  --assets-border: #444;
  --assets-dim: #9a9a9a;

  background-color: #2c2c2c;
}

.assets-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid var(--assets-border);
  font-weight: 600;
}

.version {
  padding: 1px 6px;
  border-radius: 5px;
  background-color: var(--vp-c-green-soft);
  font-size: 11px;
  line-height: 18px;
  font-weight: 500;
  color: var(--vp-c-green-1);
}

.assets-search,
.assets-library {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
}

.assets-search {
  margin: 8px;
  border: 1px solid var(--assets-border);
  border-radius: 6px;
  color: var(--assets-dim);
}

.assets-library {
  font-weight: 500;
}

.count {
  margin-left: auto;
  font-size: 12px;
  font-weight: 400;
  color: var(--assets-dim);
}

.assets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(40px, 1fr));
  gap: 4px;
  padding: 4px 10px 12px;
}

.asset {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: 6px;
  background-color: rgb(0 0 0 / 0.03);
}

html.dark .asset {
  background-color: rgb(255 255 255 / 0.04);
}

.synced {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  line-height: 21px;
  color: var(--vp-c-text-2);
}

@media (min-width: 40rem) {
  .library {
    padding: 64px 0;
  }
}
</style>
