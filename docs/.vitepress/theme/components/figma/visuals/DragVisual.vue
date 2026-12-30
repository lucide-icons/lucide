<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import {
  bell,
  camera,
  cloud,
  gift,
  globe,
  heart,
  rocket,
  star,
  sun,
} from '../../../../data/iconNodes';
import Card from '../../base/Card.vue';
import '../figma.css';

const DRAGGED = 'rocket';

const icons = [
  { name: 'heart', iconNode: heart },
  { name: 'star', iconNode: star },
  { name: DRAGGED, iconNode: rocket },
  { name: 'bell', iconNode: bell },
  { name: 'camera', iconNode: camera },
  { name: 'cloud', iconNode: cloud },
  { name: 'sun', iconNode: sun },
  { name: 'gift', iconNode: gift },
  { name: 'globe', iconNode: globe },
];
</script>

<template>
  <Card
    class="figma-visual drag-visual"
    aria-hidden="true"
  >
    <div class="frame">
      <span class="frame-label">Card</span>
      <Icon
        :iconNode="rocket"
        :name="DRAGGED"
        :size="32"
        class="dropped"
      />
      <span class="line" />
      <span class="line short" />
    </div>

    <div class="plugin">
      <span
        v-for="icon in icons"
        :key="icon.name"
        class="cell"
        :class="{ source: icon.name === DRAGGED }"
      >
        <Icon
          :iconNode="icon.iconNode"
          :name="icon.name"
          :size="20"
        />
      </span>
    </div>

    <div class="dragged">
      <Icon
        :iconNode="rocket"
        :name="DRAGGED"
        :size="20"
        class="dragged-icon"
      />
      <svg
        class="cursor"
        viewBox="0 0 24 24"
        width="18"
        height="18"
      >
        <path
          d="M4 3l7 17 2.5-7.5L21 10z"
          fill="#fff"
          stroke="#000"
          stroke-width="1.2"
          stroke-linejoin="round"
        />
      </svg>
    </div>
  </Card>
</template>

<style scoped>
.drag-visual.card {
  --loop: 4s;

  container-type: inline-size;
  flex-direction: row;
  align-items: center;
  gap: 24px;
  overflow: hidden;
}

.frame {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  height: 180px;
  padding: 100px 20px 0;
  border-radius: 8px;
  outline: 1px solid var(--vp-c-divider);
  background-color: #fff;
}

html.dark .frame {
  background-color: #2a2a2e;
}

.frame-label {
  position: absolute;
  bottom: 100%;
  left: 0;
  font-size: 11px;
  line-height: 18px;
  color: var(--vp-c-text-3);
}

.line {
  flex: none;
  width: 80%;
  height: 8px;
  border-radius: 4px;
  background-color: var(--vp-c-divider);
}

.line.short {
  width: 55%;
}

.dropped {
  position: absolute;
  top: 24px;
  left: 20px;
  animation: land var(--loop) infinite;
}

.plugin {
  display: grid;
  flex: none;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  width: 132px;
  padding: 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background-color: var(--vp-c-bg);
}

html.dark .plugin {
  border-color: #444;
  background-color: #2c2c2c;
}

.cell {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: 6px;
}

.cell.source {
  background-color: var(--vp-c-default-soft);
}

/* Starts on the plugin's rocket cell and moves to the spot of `.dropped` in the frame. The
   distance depends on the panel's width: `100cqw` is that width without its padding. */
.dragged {
  position: absolute;
  top: calc(50% - 55px);
  right: 35px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  opacity: 0;
  animation: drag var(--loop) infinite;
}

.dragged-icon {
  opacity: 0.85;
}

.cursor {
  position: absolute;
  top: 18px;
  left: 18px;
}

@keyframes drag {
  0%,
  10% {
    transform: none;
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  55% {
    transform: translate(calc(63px - 100cqw), -11px);
    opacity: 1;
  }
  62%,
  100% {
    transform: translate(calc(63px - 100cqw), -11px);
    opacity: 0;
  }
}

@keyframes land {
  0%,
  56% {
    opacity: 0;
    transform: scale(0.6);
  }
  62%,
  90% {
    opacity: 1;
    transform: none;
  }
  100% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dropped,
  .dragged {
    animation: none !important;
  }
}
</style>
