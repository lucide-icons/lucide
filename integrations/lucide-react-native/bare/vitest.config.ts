import { reactNative } from 'vitest-native';
import { defineConfig } from 'vitest/config';

// Both platforms render the real `react-native-svg`. The plugin replaces it with a stub by
// default, which would hide exactly what these tests are for: the props the native views get.
const project = (platform: 'ios' | 'android') => ({
  plugins: [reactNative({ engine: 'native', platform, presets: { svg: false } })],
  test: { name: platform, include: ['tests/*.native.spec.tsx'] },
});

export default defineConfig({
  test: { projects: [project('ios'), project('android')] },
});
