import { createSharedComposable, useMediaQuery } from '@vueuse/core';
import { ref } from 'vue';

export const useSketchSearch = createSharedComposable(() => ({
  isDesktop: useMediaQuery('(min-width: 60rem)'),
  isDrawing: ref(false),
}));
