<template>
  <div class="search-bar">
    <slot />
  </div>
</template>

<style scoped>
.search-bar {
  margin-bottom: 16px;
  position: sticky;
  z-index: 10;
  top: var(--vp-layout-top-height);
  width: 100%;
  display: flex;
  margin-bottom: 32px;
  background: var(--vp-c-bg);
  box-shadow: 0 16px 24px var(--vp-c-bg);
  gap: 16px;
}

.search-bar :deep(:is(.select-button, .sketch-button)) {
  padding: 11px 14px;
  background-color: var(--vp-c-bg-alt);
  color: var(--vp-c-text-2);
  flex-shrink: 0;
  flex: 1;
  font-weight: 500;
  cursor: pointer;
}

.search-bar :deep(.select-button):hover,
.search-bar :deep(.select-button):focus {
  border-color: var(--vp-c-brand);
  background: var(--vp-c-bg-alt);
}

.search-bar :deep(.sketch-button) {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: none;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  font-size: 14px;
  line-height: 20px;
  transition:
    border-color 0.25s,
    box-shadow 0.25s;
}

.search-bar :deep(.sketch-button):hover,
.search-bar :deep(.sketch-button):focus,
.search-bar :deep(.sketch-button[aria-expanded='true']) {
  outline: none;
  border-color: var(--vp-c-brand);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--vp-c-brand) 15%, transparent);
}

.search-bar :deep(.select-options) {
  min-width: 160px;
}

.search-bar :deep(.select-option) {
  padding-right: 36px;
  padding-left: 8px;
}

.search-bar :deep(.select-icon) {
  display: none;
}

.search-bar :deep(.select-button .select-text),
.search-bar :deep(.sketch-button > span) {
  display: none;
}

@media (min-width: 40rem) {
  .search-bar :deep(:is(.select-button, .sketch-button)) {
    padding-inline: 16px;
  }

  .search-bar :deep(.select-button .select-text),
  .search-bar :deep(.sketch-button > span) {
    display: block;
  }
}

@media (min-width: 60rem) {
  .search-bar :deep(.sketch-button) {
    display: none;
  }

  .search-bar {
    padding-top: 32px;
    margin-top: calc((var(--vp-layout-top-height, 0px) + 33px) * -1);
    top: calc(var(--vp-layout-top-height, 0px) + 64px);
  }
}
</style>
