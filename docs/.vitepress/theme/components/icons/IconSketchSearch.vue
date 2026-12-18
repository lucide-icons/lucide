<script setup lang="ts">
import { useThrottleFn } from '@vueuse/core';
import Icon from '@lucide/vue/src/Icon';
import { computed, onMounted, onUnmounted, ref, shallowRef, toRaw, triggerRef, watch } from 'vue';
import { trash, undo2 } from '../../../data/iconNodes';
import { useSketchSearch } from '../../composables/useSketchSearch';
import type { IconEntity, SketchPoint, SketchSearchRequest, SketchSearchResult } from '../../types';
import Button from '../base/Button.vue';

const props = defineProps<{ icons: IconEntity[] }>();
const emit = defineEmits<{ matches: [IconEntity[]] }>();

const { isDesktop } = useSketchSearch();
const canvas = ref<SVGSVGElement>();
const strokes = shallowRef<SketchPoint[][]>([]);
const failed = ref(false);
const paths = computed(() =>
  strokes.value.map(([start, ...points]) => `M${start.join(' ')}L${[start, ...points].join(' ')}`),
);

let worker: Worker | undefined;
let pointerId: number | undefined;
let requestId = 0;

function send(request: SketchSearchRequest) {
  worker?.postMessage(request);
}

function search() {
  if (!worker) return;

  requestId++;

  if (!strokes.value.length) {
    emit('matches', []);
    return;
  }

  send({ type: 'search', id: requestId, strokes: strokes.value });
}

const searchWhileDrawing = useThrottleFn(search, 80, true);

function indexIcons() {
  send({ type: 'index', icons: props.icons.map((icon) => toRaw(icon.iconNode)) });
  search();
}

onMounted(() => {
  worker = new Worker(new URL('../../utils/searchIconsBySketch.worker.ts', import.meta.url), {
    type: 'module',
  });
  worker.onmessage = ({ data }: MessageEvent<SketchSearchResult>) => {
    if (data.id === requestId) {
      emit(
        'matches',
        data.matches.map((index) => props.icons[index]),
      );
    }
  };
  worker.onerror = () => {
    failed.value = true;
    emit('matches', []);
    worker?.terminate();
    worker = undefined;
  };

  indexIcons();

  if (!isDesktop.value) {
    canvas.value?.focus();
  }
});

onUnmounted(() => {
  worker?.terminate();
  worker = undefined;
});

watch(() => props.icons, indexIcons);

function getPoint(event: PointerEvent): SketchPoint {
  const { left, top, width, height } = (
    event.currentTarget as SVGSVGElement
  ).getBoundingClientRect();
  const x = ((event.clientX - left) / width) * 240;
  const y = ((event.clientY - top) / height) * 240;

  return [Math.max(0, Math.min(240, x)), Math.max(0, Math.min(240, y))];
}

function startStroke(event: PointerEvent) {
  if (pointerId !== undefined || event.button !== 0 || failed.value) return;

  pointerId = event.pointerId;
  canvas.value?.setPointerCapture(pointerId);
  strokes.value = [...strokes.value, [getPoint(event)]];
  void searchWhileDrawing();
}

function drawStroke(event: PointerEvent) {
  if (pointerId !== event.pointerId) return;

  const stroke = strokes.value.at(-1);

  if (stroke) {
    stroke.push(getPoint(event));
    triggerRef(strokes);
    void searchWhileDrawing();
  }
}

function endStroke(event: PointerEvent) {
  if (pointerId !== event.pointerId) return;

  pointerId = undefined;
  search();
}

function undoStroke() {
  pointerId = undefined;
  strokes.value = strokes.value.slice(0, -1);
  search();
}

function clearSketch() {
  pointerId = undefined;
  strokes.value = [];
  search();
}

defineExpose({ paths, clearSketch });
</script>

<template>
  <section
    class="sketch-search"
    aria-label="Draw to search"
  >
    <div class="sketch-toolbar">
      <span>Draw to search</span>
      <div class="sketch-actions">
        <Button
          type="button"
          aria-label="Undo stroke"
          title="Undo stroke"
          :disabled="!strokes.length"
          @click="undoStroke"
        >
          <Icon
            :iconNode="undo2"
            name="undo-2"
            :size="18"
            aria-hidden="true"
          />
        </Button>
        <Button
          type="button"
          aria-label="Clear drawing"
          title="Clear drawing"
          :disabled="!strokes.length"
          @click="clearSketch"
        >
          <Icon
            :iconNode="trash"
            name="trash"
            :size="18"
            aria-hidden="true"
          />
        </Button>
      </div>
    </div>
    <div class="sketch-surface">
      <svg
        ref="canvas"
        class="sketch-canvas"
        viewBox="0 0 240 240"
        tabindex="0"
        role="img"
        aria-label="Drawing surface"
        @pointerdown="startStroke"
        @pointermove="drawStroke"
        @pointerup="endStroke"
        @pointercancel="endStroke"
        @lostpointercapture="endStroke"
      >
        <path
          v-for="(path, index) in paths"
          :key="index"
          :d="path"
          fill="none"
          stroke="currentColor"
          stroke-width="4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <p
        v-if="failed"
        class="sketch-hint"
        role="status"
      >
        Drawing search is unavailable.
      </p>
      <p
        v-else-if="!strokes.length"
        class="sketch-hint"
      >
        Sketch an icon here
      </p>
    </div>
  </section>
</template>

<style scoped>
.sketch-search {
  padding: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background-color: var(--vp-c-bg-alt);
}

@media (min-width: 60rem) {
  .sketch-search {
    background-color: var(--vp-c-bg);
  }
}

.sketch-toolbar,
.sketch-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.sketch-toolbar {
  justify-content: space-between;
  margin-bottom: 8px;
  padding-left: 4px;
  font-size: 14px;
  font-weight: 600;
}

.sketch-actions :disabled {
  opacity: 0.4;
  pointer-events: none;
}

.sketch-surface {
  position: relative;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background:
    radial-gradient(var(--vp-c-divider) 1px, transparent 1px) center / 16px 16px,
    var(--vp-c-bg);
}

.sketch-canvas {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  border-radius: inherit;
  cursor: crosshair;
  touch-action: none;
  user-select: none;
}

.sketch-canvas:focus:not(:focus-visible) {
  outline: none;
}

.sketch-canvas:focus-visible {
  outline: 2px solid var(--vp-c-brand);
  outline-offset: 2px;
}

.sketch-hint {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
  pointer-events: none;
}
</style>
