<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import { check } from '../../../data/iconNodes';

defineProps<{
  title: string;
  description: string;
  features?: string[];
  /** Puts the visual on the left on wide screens. */
  flip?: boolean;
}>();
</script>

<template>
  <div
    class="story"
    :class="{ flip }"
  >
    <div class="text">
      <slot name="before" />
      <h2 class="title">{{ title }}</h2>
      <p class="description">{{ description }}</p>
      <ul
        v-if="features"
        class="features"
      >
        <li
          v-for="feature in features"
          :key="feature"
          class="feature"
        >
          <Icon
            :iconNode="check"
            name="check"
            :size="18"
            class="check"
          />
          {{ feature }}
        </li>
      </ul>
      <slot />
    </div>
    <slot name="visual" />
  </div>
</template>

<style scoped>
.story {
  --figma-accent: var(--vp-c-brand-5);

  display: grid;
  gap: 24px;
  align-items: center;
}

html.dark .story {
  --figma-accent: var(--vp-c-brand-1);
}

.story > * {
  min-width: 0;
}

.title {
  margin: 0 0 12px;
  font-size: 32px;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: -0.01em;
  text-wrap: balance;
  color: var(--vp-c-text-1);
}

.description {
  margin: 0;
  font-size: 16px;
  line-height: 25.6px;
  color: var(--vp-c-text-2);
}

.features {
  display: grid;
  gap: 10px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
  font-size: 15px;
  color: var(--vp-c-text-2);
}

.feature {
  display: flex;
  gap: 10px;
}

.check {
  flex: none;
  margin-top: 3px;
  color: var(--figma-accent);
}

@media (min-width: 48rem) {
  .story {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 48px;
  }

  .title {
    line-height: 1.15;
  }

  .story.flip .text {
    order: 1;
  }
}
</style>
