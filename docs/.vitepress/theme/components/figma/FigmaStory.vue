<script setup lang="ts">
import Icon from '@lucide/vue/src/Icon';
import SponsorSectionHeader from '../sponsor/SponsorSectionHeader.vue';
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
      <SponsorSectionHeader
        :title="title"
        :description="description"
      />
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
  display: grid;
  gap: 24px;
  align-items: center;
}

.story > * {
  min-width: 0;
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
  color: var(--sponsor-accent);
}

@media (min-width: 48rem) {
  .story {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 48px;
  }

  .story.flip .text {
    order: 1;
  }
}
</style>
