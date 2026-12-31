<script setup lang="ts">
import Kbd from '../base/Kbd.vue';
import SponsorSection from '../sponsor/SponsorSection.vue';
import FigmaStory from './FigmaStory.vue';
import SearchVisual from './visuals/SearchVisual.vue';
import DragVisual from './visuals/DragVisual.vue';
import CustomizerVisual from './visuals/CustomizerVisual.vue';
import QuickActionsVisual from './visuals/QuickActionsVisual.vue';
import EditorsVisual from './visuals/EditorsVisual.vue';
import { data } from './figma.data';
</script>

<template>
  <SponsorSection class="stories">
    <FigmaStory
      class="story"
      title="Find icons fast"
      :description="`Search all ${data.iconsCount} icons by name, tag or what you're looking for. Results sort by relevance as you type, and you can browse by category when you don't know the name.`"
      :features="[
        'Search by name, tags and related words',
        'Sort by relevance, popular, newest or name',
        'Browse every icon by category',
      ]"
    >
      <template #visual><SearchVisual /></template>
    </FigmaStory>

    <FigmaStory
      class="story"
      flip
      title="Drag and drop"
      description="Drag any icon out of the plugin and drop it where you need it. It lands right under your cursor, inside the frame you drop it on."
      :features="[
        'Drops into frames and auto layout at the spot you choose',
        'Uses your size, stroke and style settings',
        'Or just click an icon to place it at your selection',
      ]"
    >
      <template #visual><DragVisual /></template>
    </FigmaStory>

    <FigmaStory
      class="story"
      title="Make every icon yours"
      description="The Customizer sits right next to the icons. Set a color, stroke width and size, and every icon you insert follows them. The grid previews your settings as you change them."
      :features="[
        'Color: keep the default or pick your own',
        'Stroke width and size with a slider or an exact value',
        'Non-scaling stroke keeps the stroke width when you resize',
      ]"
    >
      <template #visual><CustomizerVisual /></template>
    </FigmaStory>

    <FigmaStory
      class="story"
      flip
      title="Insert without opening anything"
      description="Run Lucide from Figma's quick actions, type an icon name, and give it a size if you want one. The icon lands at your selection."
    >
      <p class="shortcut"><Kbd>⌘</Kbd><Kbd>/</Kbd> then “Lucide”, the icon name, and a size</p>
      <template #visual><QuickActionsVisual /></template>
    </FigmaStory>

    <FigmaStory
      class="story"
      title="Use it in Slides, FigJam and Buzz"
      description="The same plugin runs in every Figma editor. Add icons to a pitch deck, a workshop board or a social post with the same search and settings."
      :features="[
        'Figma Slides: icons for bullet points, agendas and title slides',
        'FigJam: mark up stickies, flows and diagrams',
        'Figma Buzz: on-brand icons in marketing assets',
      ]"
    >
      <template #visual><EditorsVisual /></template>
    </FigmaStory>
  </SponsorSection>
</template>

<style scoped>
.stories {
  background-color: var(--vp-c-bg-alt);
}

.story + .story {
  padding-top: 32px;
  border-top: 1px solid var(--vp-c-divider);
}

.shortcut {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 16px 0 0;
  font-size: 14px;
  color: var(--vp-c-text-2);
}
</style>
