<script setup vapor lang="ts">
import { reactive, ref } from 'vue';
import { Search, Pen, setLucideProps } from '@lucide/vue/experimental/vapor';

const large = ref(false);
const forwarded = { icon: 'unrelated', 'data-forwarded': 'yes' };
const defaults = reactive({ size: 36, color: 'orange', class: 'global', nonScalingStroke: true });
setLucideProps(defaults);

function toggle() {
  large.value = !large.value;
  defaults.size = large.value ? 60 : 36;
  defaults.color = large.value ? 'blue' : 'orange';
}
</script>

<template>
  <button @click="toggle">Update</button>
  <Search
    id="search"
    :size="large ? 48 : 24"
    :color="large ? 'green' : 'red'"
    :stroke-width="large ? 4 : 3"
    absolute-stroke-width
    :non-scaling-stroke="large"
    :class="{ local: true, large }"
    :aria-label="large ? 'Find' : undefined"
    :data-large="large"
    @click="toggle"
  >
    <title>{{ large ? 'Large' : 'Small' }}</title>
  </Search>
  <Pen id="pen" />
  <Search
    id="visible"
    v-bind="forwarded"
    aria-hidden="false"
  />
</template>
