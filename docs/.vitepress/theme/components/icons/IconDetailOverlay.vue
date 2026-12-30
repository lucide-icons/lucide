<script setup lang="ts">
import type { IconEntity } from '../../types';
import { computed } from 'vue';
import createLucideIcon from '@lucide/vue/src/createLucideIcon';
import Button from '../base/Button.vue';
import IconContributors from './IconContributors.vue';
import IconPreview from './IconPreview.vue';
import { x, expand } from '../../../data/iconNodes';
import IconInfo from './IconInfo.vue';
import Badge from '../base/Badge.vue';
import { computedAsync } from '@vueuse/core';
import { satisfies } from 'semver';
import { useExternalLibs } from '../../composables/useExternalLibs';
import EditInStudioButton from './EditInStudioButton.vue';
import useIconPageNavigation from '../../composables/useIconPageNavigation';

const props = defineProps<{
  iconName: string | null;
}>();

const { externalIconNodes } = useExternalLibs();

const goToIconPage = useIconPageNavigation();

const icon = computedAsync<IconEntity | null>(async (onCancel) => {
  // The drawer can close or switch to another icon while this one loads
  const { iconName } = props;
  let isCancelled = false;
  onCancel(() => (isCancelled = true));

  if (iconName) {
    try {
      if (iconName.includes(':')) {
        const [library, name] = iconName.split(':');

        return externalIconNodes.value[library].find((icon) => icon.name === name);
      } else {
        return (await import(`../../../data/iconDetails/${iconName}.ts`))
          .default as IconEntity;
      }
    } catch (err) {
      if (!isCancelled && !iconName.includes(':')) {
        goToIconPage(`/icons/${iconName}`);
      }
    }
  }
  return null;
}, null);

const emit = defineEmits(['close']);
const isOpen = computed(() => !!icon.value);

function releaseTagLink(version) {
  const shouldAddV = satisfies(version, `<0.266.0`);

  return `https://github.com/lucide-icons/lucide/releases/tag/${shouldAddV ? 'v' : ''}${version}`;
}

function onClose() {
  emit('close');
}

const CloseIcon = createLucideIcon('Close', x);
const Expand = createLucideIcon('Expand', expand);
</script>

<template>
  <Transition
    name="drawer"
    appear
  >
    <div
      class="overlay-container"
      v-if="icon"
    >
      <div class="overlay-panel">
        <nav class="overlay-menu">
          <Badge
            v-if="icon.awaitingRelease"
            class="version awaiting-release"
            >Unreleased</Badge
          >
          <Badge
            v-else-if="icon.createdRelease"
            class="version"
            :href="releaseTagLink(icon.createdRelease.version)"
          >
              {{ icon.createdRelease.version }}
          </Badge>
          <EditInStudioButton :icon="icon"/>
          <Button
            @click="
              goToIconPage(
                icon.externalLibrary
                  ? `/icons/${icon.externalLibrary}/${icon.name}`
                  : `/icons/${icon.name}`,
              )
            "
          >
            <component :is="Expand" />
          </Button>
          <Button @click="onClose">
            <component :is="CloseIcon" />
          </Button>
        </nav>
        <IconPreview
          id="previewer"
          :name="icon.name"
          :iconNode="icon.iconNode"
          customizable
        />
        <IconInfo
          :icon="icon"
          popoverPosition="top"
        >
          <template v-slot:footer>
            <IconContributors
              :icon="icon"
              class="contributors"
            />
          </template>
        </IconInfo>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.overlay-container {
  position: fixed;
  top: 0;
  left: var(--left, 0);
  right: var(--right, 0);
  bottom: 0;
  pointer-events: none;
  height: 100%;
  width: 100%;
  display: flex;
  align-items: flex-end;
  width: auto;
}

@media (min-width: 60rem) {
  .overlay-container {
    --left: var(--vp-sidebar-width);
  }
}

@media (min-width: 90rem) {
  .overlay-container {
    --left: calc((100% - (var(--vp-layout-max-width) - 64px)) / 2 + var(--vp-sidebar-width) - 32px);
    --right: calc(((100% - (var(--vp-layout-max-width) - var(--vp-sidebar-width))) - 272px) / 2);
  }
  .overlay-panel {
    border-top-right-radius: 8px;
  }
}

.overlay-panel {
  position: relative;
  width: 100%;
  margin: 0 auto;
  padding: 1rem;
  background-color: var(--vp-c-bg-elv);
  border-top: 1px solid var(--vp-c-divider);
  border-right: 1px solid var(--vp-c-divider);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  will-change: transform;
  pointer-events: all;
  height: 288px;
  padding: 24px;
  display: flex;
  box-shadow: var(--vp-shadow-5);
}

.icon-info {
  padding-left: 24px;
  flex-basis: 100%;
}

.icon-tags {
  font-size: 16px;
  color: var(--vp-c-text-2);
  font-weight: 500;
}

.overlay-menu {
  position: absolute;
  top: 24px;
  right: 24px;
  display: flex;
  gap: 8px;
  align-items: center;
}

.drawer-enter-active {
  transition:
    opacity 0.5s,
    transform 0.25s ease;
}

.drawer-leave-active {
  transition:
    opacity 0.25s ease,
    transform 1.6s ease-out;
}

.drawer-enter-from,
.drawer-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

.version {
  margin-right: 24px;
}

.version.awaiting-release {
  color: var(--vp-c-danger-3);
}

.contributors {
  justify-content: flex-end;
  position: absolute;
  bottom: 24px;
  right: 24px;
}
</style>
