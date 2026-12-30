<script setup lang="ts">
import VPButton from 'vitepress/dist/client/theme-default/components/VPButton.vue';
import FigmaAppIcon from './FigmaAppIcon.vue';
import FigmaPill from './FigmaPill.vue';
import FigmaPluginPreview from './FigmaPluginPreview.vue';
import { FIGMA_PLUGIN_URL } from './links';

const apps = [
  { id: 'figma', name: 'Figma' },
  { id: 'figjam', name: 'FigJam' },
  { id: 'slides', name: 'Slides' },
  { id: 'buzz', name: 'Buzz' },
] as const;
</script>

<template>
  <!-- The hero is a dark Figma canvas in both themes, so it always uses the dark theme's colors. -->
  <section class="hero dark">
    <div class="inner">
      <div class="intro">
        <FigmaPill>Figma plugin</FigmaPill>
        <h1 class="title">Lucide for <span class="accent">Figma</span></h1>
        <p class="lead">
          Search all Lucide icons and drop them into your design at the size and stroke you want.
          When a new Lucide release ships, update your icons in one click.
        </p>
        <div class="actions">
          <VPButton
            class="install"
            :href="FIGMA_PLUGIN_URL"
            text="Install Plugin"
          />
          <VPButton
            href="#file"
            text="Get the Figma file"
            theme="alt"
          />
        </div>
        <ul
          class="apps"
          aria-label="Works in"
        >
          <li
            v-for="app in apps"
            :key="app.id"
            class="app"
          >
            <FigmaAppIcon
              :app="app.id"
              class="app-icon"
            />
            {{ app.name }}
          </li>
        </ul>
      </div>

      <FigmaPluginPreview class="preview" />
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: clip;
  height: 960px;
  padding-top: 40px;
  border-bottom: 1px solid #2e2e32;
  background-color: #1e1e21;
  background-image: radial-gradient(rgb(255 255 255 / 0.08) 1px, transparent 1px);
  background-size: 20px 20px;
  color: var(--vp-c-text-1);

  /* These are resolved on the root element, so the `dark` class doesn't change them. */
  --vp-button-alt-border: #3a3a40;
  --vp-button-alt-text: var(--vp-c-text-1);
  --vp-button-alt-bg: #2a2a30;
  --vp-button-alt-hover-border: #6a6a71;
  --vp-button-alt-hover-text: var(--vp-c-text-1);
  --vp-button-alt-hover-bg: #2a2a30;
  --vp-button-alt-active-border: #6a6a71;
  --vp-button-alt-active-text: var(--vp-c-text-1);
  --vp-button-alt-active-bg: #323238;
}

/* Fades the canvas out towards the page below. */
.hero::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 200px;
  background: linear-gradient(to bottom, rgb(30 30 33 / 0), rgb(30 30 33 / 0.8) 60%, #1e1e21);
  pointer-events: none;
}

.inner {
  display: grid;
  gap: 96px;
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 24px;
}

.inner > * {
  min-width: 0;
}

.intro {
  padding-top: 8px;
}

.title {
  margin: 18px 0 16px;
  font-size: 40px;
  line-height: 1.05;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.accent {
  color: var(--vp-c-brand-1);
}

.lead {
  max-width: 540px;
  margin: 0 0 28px;
  font-size: 18px;
  line-height: 28.8px;
  color: var(--vp-c-text-2);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.actions .VPButton {
  height: 44px;
  border-radius: 22px;
}

.install {
  --vp-button-brand-bg: var(--vp-c-brand-5);
  --vp-button-brand-hover-bg: var(--vp-c-brand-4);
  --vp-button-brand-active-bg: var(--vp-c-brand-5);
}

.apps {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  margin: 24px 0 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.app {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.app-icon {
  width: 22px;
  height: 22px;
}

@media (min-width: 40rem) {
  .title {
    font-size: 56px;
  }

  .apps {
    column-gap: 18px;
  }
}

/* From here the 606px wide plugin fits next to the text. */
@media (min-width: 75rem) {
  .hero {
    height: 700px;
    padding-top: 80px;
  }

  .hero::after {
    height: 220px;
  }

  .inner {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: 48px;
  }

  .intro {
    padding-top: 38px;
  }

  .preview {
    margin-top: 24px;
  }
}
</style>
