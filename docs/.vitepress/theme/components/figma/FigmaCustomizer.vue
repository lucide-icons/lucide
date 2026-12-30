<script setup lang="ts">
import { useId } from 'vue';
import { STYLE_DEFAULTS } from '../../composables/useIconStyle';
import ColorPicker from '../base/ColorPicker.vue';
import Input from '../base/Input.vue';
import InputField from '../base/InputField.vue';
import RangeSlider from '../base/RangeSlider.vue';
import ResetButton from '../base/ResetButton.vue';
import Switch from '../base/Switch.vue';
import './figma.css';

const STROKE_WIDTH = { min: 0.5, max: 3, step: 0.25 };
const SIZE = { min: 16, max: 48, step: 1 };

const color = defineModel<string>('color', { default: STYLE_DEFAULTS.color });
const strokeWidth = defineModel<number>('strokeWidth', { default: STYLE_DEFAULTS.strokeWidth });
const size = defineModel<number>('size', { default: STYLE_DEFAULTS.size });
const nonScalingStroke = defineModel<boolean>('nonScalingStroke', {
  default: STYLE_DEFAULTS.nonScalingStroke,
});

defineProps<{ isCustomized?: boolean }>();
defineEmits<{ reset: [] }>();

const id = useId();

/** Values outside the range are ignored while typing, `restore` puts the last valid one back. */
const isInRange = (value: string, { min, max }: { min: number; max: number }) =>
  value !== '' && Number(value) >= min && Number(value) <= max;

function restore(event: FocusEvent, value: number) {
  (event.target as HTMLInputElement).value = String(value);
}
</script>

<template>
  <div class="customizer">
    <div class="figma-ui-toolbar">
      <span class="tab active">Customizer</span>
      <span class="tab">View</span>
      <ResetButton
        class="reset"
        :disabled="!isCustomized"
        @click="$emit('reset')"
      />
    </div>

    <div class="controls">
      <InputField
        :id="`${id}-color`"
        label="Color"
      >
        <ColorPicker
          :id="`${id}-color`"
          v-model="color"
        />
      </InputField>

      <InputField
        :id="`${id}-stroke-width`"
        label="Stroke width"
      >
        <template #display>{{ strokeWidth }}px</template>
        <RangeSlider
          :id="`${id}-stroke-width`"
          v-model="strokeWidth"
          v-bind="STROKE_WIDTH"
        />
        <Input
          type="number"
          aria-label="Stroke width value"
          v-bind="STROKE_WIDTH"
          :modelValue="String(strokeWidth)"
          @update:modelValue="isInRange($event, STROKE_WIDTH) && (strokeWidth = Number($event))"
          @blur="restore($event, strokeWidth)"
        />
      </InputField>

      <InputField
        :id="`${id}-size`"
        label="Size"
      >
        <template #display>{{ size }}px</template>
        <RangeSlider
          :id="`${id}-size`"
          v-model="size"
          v-bind="SIZE"
        />
        <Input
          type="number"
          aria-label="Size value"
          v-bind="SIZE"
          :modelValue="String(size)"
          @update:modelValue="isInRange($event, SIZE) && (size = Number($event))"
          @blur="restore($event, size)"
        />
      </InputField>

      <InputField
        :id="`${id}-non-scaling-stroke`"
        label="Non-scaling stroke"
      >
        <template #display>
          <Switch
            :id="`${id}-non-scaling-stroke`"
            v-model="nonScalingStroke"
          />
        </template>
      </InputField>
    </div>
  </div>
</template>

<style scoped>
.customizer {
  --color-picker-bg: var(--figma-ui-field);
  --slider-bar-color: var(--figma-ui-border);
}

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

.reset {
  margin-left: auto;
}

.controls {
  padding: 12px 16px;
}

.controls :deep(.input) {
  height: 28px;
  margin-top: 8px;
  background-color: var(--figma-ui-field);
  font-size: 13px;
}
</style>
