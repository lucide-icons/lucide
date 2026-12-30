<script setup lang="ts">
import { computed, useId } from 'vue';
import Icon from '@lucide/vue/src/Icon';
import { chevronDown, panelLeft, rows3, ruler } from '../../../data/iconNodes';
import './figma.css';

const STROKE_WIDTH = { min: 0.5, max: 3, step: 0.25 };
const SIZE = { min: 16, max: 48, step: 1 };

const COLORS = [
  { name: 'default', value: '' },
  { name: 'Coral', value: '#f67373' },
  { name: 'Blue', value: '#0d99ff' },
  { name: 'Green', value: '#14ae5c' },
  { name: 'Purple', value: '#9747ff' },
];

const color = defineModel<string>('color', { default: '' });
const strokeWidth = defineModel<number>('strokeWidth', { default: 2 });
const size = defineModel<number>('size', { default: 24 });
const nonScalingStroke = defineModel<boolean>('nonScalingStroke', { default: false });

defineEmits<{ reset: [] }>();

const id = useId();
const colorName = computed(() => COLORS.find(({ value }) => value === color.value)?.name);

const progress = (value: number, { min, max }: { min: number; max: number }) =>
  `${((value - min) / (max - min)) * 100}%`;

/** Keeps typed values within the slider's range, and restores the old value when it's no number. */
function getNumber(event: Event, current: number, { min, max }: { min: number; max: number }) {
  const input = event.target as HTMLInputElement;
  const value = Number.isNaN(input.valueAsNumber)
    ? current
    : Math.min(Math.max(input.valueAsNumber, min), max);

  input.value = String(value);

  return value;
}
</script>

<template>
  <div class="customizer">
    <div
      class="figma-ui-toolbar"
      aria-hidden="true"
    >
      <span class="tab active">Customizer</span>
      <span class="tab">View</span>
      <Icon
        :iconNode="panelLeft"
        name="panel-left"
        :size="16"
        class="panel-icon"
      />
    </div>

    <div class="controls">
      <label
        class="label"
        :for="`${id}-color`"
        >Color</label
      >
      <div class="figma-ui-field color-field">
        <span
          class="swatch"
          :class="{ empty: !color }"
          :style="{ backgroundColor: color || undefined }"
        />
        {{ colorName }}
        <Icon
          :iconNode="chevronDown"
          name="chevron-down"
          :size="12"
          class="chevron"
        />
        <select
          :id="`${id}-color`"
          v-model="color"
        >
          <option
            v-for="option in COLORS"
            :key="option.name"
            :value="option.value"
          >
            {{ option.name }}
          </option>
        </select>
      </div>

      <div class="row">
        <label
          class="label"
          :for="`${id}-stroke-width`"
          >Stroke width</label
        >
        <span class="value">{{ strokeWidth }}px</span>
      </div>
      <input
        :id="`${id}-stroke-width`"
        v-model.number="strokeWidth"
        type="range"
        class="slider"
        v-bind="STROKE_WIDTH"
        :style="{ '--progress': progress(strokeWidth, STROKE_WIDTH) }"
      />
      <div class="figma-ui-field number-field">
        <Icon
          :iconNode="rows3"
          name="rows-3"
          :size="12"
        />
        <input
          type="number"
          aria-label="Stroke width value"
          v-bind="STROKE_WIDTH"
          :value="strokeWidth.toFixed(2)"
          @change="strokeWidth = getNumber($event, strokeWidth, STROKE_WIDTH)"
        />
      </div>

      <div class="row">
        <label
          class="label"
          :for="`${id}-size`"
          >Size</label
        >
        <span class="value">{{ size }}px</span>
      </div>
      <input
        :id="`${id}-size`"
        v-model.number="size"
        type="range"
        class="slider"
        v-bind="SIZE"
        :style="{ '--progress': progress(size, SIZE) }"
      />
      <div class="figma-ui-field number-field">
        <Icon
          :iconNode="ruler"
          name="ruler"
          :size="12"
        />
        <input
          type="number"
          aria-label="Size value"
          v-bind="SIZE"
          :value="size"
          @change="size = getNumber($event, size, SIZE)"
        />
      </div>

      <div class="label non-scaling-title">Non-scaling stroke</div>
      <label class="toggle">
        <input
          v-model="nonScalingStroke"
          type="checkbox"
        />
        <span class="switch" />
        Keep stroke width when resizing
      </label>
      <button
        type="button"
        class="reset"
        @click="$emit('reset')"
      >
        Reset
      </button>
    </div>
  </div>
</template>

<style scoped>
.tab {
  padding: 4px 8px;
  border-radius: 5px;
  color: var(--figma-ui-text-2);
}

.tab.active {
  background-color: var(--figma-ui-hover);
  font-weight: 600;
  color: var(--figma-ui-text);
}

.panel-icon {
  margin: 0 4px 0 auto;
}

.controls {
  display: flex;
  flex-direction: column;
  padding: 13px 16px 16px;
}

.label {
  font-weight: 600;
}

.row {
  display: flex;
  justify-content: space-between;
  margin-top: 16px;
}

.value {
  color: var(--figma-ui-text-2);
}

.color-field {
  position: relative;
  margin-top: 6px;
}

.color-field select {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  cursor: pointer;
}

.color-field option {
  background-color: var(--figma-ui-bg);
}

.swatch {
  width: 14px;
  height: 14px;
  border-radius: 3px;
}

.swatch.empty {
  background: repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 7px 7px;
}

.chevron {
  margin-left: auto;
}

.slider {
  --thumb-shadow:
    inset 0 0 0 4.5px #fff, inset 0 0 0 8px var(--vp-c-brand-3), 0 0 0 0.5px rgb(0 0 0 / 0.2),
    0 1px 3px rgb(0 0 0 / 0.2);

  appearance: none;
  width: 100%;
  height: 16px;
  margin: 6px 0 10px;
  border: 1px solid var(--figma-ui-border);
  border-radius: 8px;
  background: linear-gradient(var(--vp-c-brand-3), var(--vp-c-brand-3)) 0 / var(--progress) 100%
    no-repeat var(--figma-ui-field);
  cursor: pointer;
}

.slider::-webkit-slider-thumb {
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: #fff;
  box-shadow: var(--thumb-shadow);
}

.slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border: 0;
  border-radius: 50%;
  background-color: #fff;
  box-shadow: var(--thumb-shadow);
}

.slider:focus-visible,
.reset:focus-visible,
.toggle input:focus-visible + .switch {
  outline: 1.5px solid var(--figma-ui-selection);
  outline-offset: 2px;
}

.number-field input {
  font-variant-numeric: tabular-nums;
}

.non-scaling-title {
  margin-top: 16px;
}

.toggle {
  position: relative;
  display: flex;
  gap: 8px;
  margin-top: 8px;
  color: var(--figma-ui-text-2);
  cursor: pointer;
}

.toggle input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.switch {
  position: relative;
  flex: none;
  width: 32px;
  height: 16px;
  border-radius: 8px;
  background-color: var(--figma-ui-switch);
}

.switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #fff;
  transition: transform 0.15s;
}

.toggle input:checked + .switch {
  background-color: var(--vp-c-brand-3);
}

.toggle input:checked + .switch::after {
  transform: translateX(16px);
}

.reset {
  height: 24px;
  margin-top: 12px;
  border: 1px solid var(--figma-ui-control-border);
  border-radius: 5px;
}

.reset:hover {
  background-color: var(--figma-ui-hover);
}
</style>
