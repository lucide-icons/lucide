<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import { info, panelLeft, slidersHorizontal, x } from '../../../data/iconNodes';
import { data as release } from '../home/HomeHeroInfoBefore.data';
import FigmaCustomizer from './FigmaCustomizer.vue';
import FigmaToolbar from './FigmaToolbar.vue';
import { data } from './figma.data';
import './figma.css';
</script>

<template>
  <div
    class="preview"
    aria-hidden="true"
    inert
  >
    <div class="canvas">
      <div class="frame-label">Icons</div>
      <div class="frame">
        <Icon
          v-for="icon in data.canvasIcons"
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
        <FigmaCustomizer class="customizer" />

        <div class="browser">
          <FigmaToolbar :placeholder="`Search ${data.iconsCount} icons`">
            <Icon
              :iconNode="panelLeft"
              name="panel-left"
              :size="16"
              class="panel-toggle"
            />
          </FigmaToolbar>

          <div class="results">
            <div
              v-for="category in data.pluginCategories"
              :key="category.title"
              class="figma-ui-grid section"
            >
              <div class="figma-ui-heading">{{ category.title }}</div>
              <span
                v-for="icon in category.icons"
                :key="icon.name"
                class="figma-ui-icon"
              >
                <Icon
                  :iconNode="icon.iconNode"
                  :name="icon.name"
                />
              </span>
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

.results {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding: 8px;
}

.section {
  justify-content: center;
}

.section + .section {
  margin-top: 8px;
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
}
</style>
