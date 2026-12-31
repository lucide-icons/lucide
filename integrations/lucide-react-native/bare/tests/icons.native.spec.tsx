import { render, screen, userEvent } from '@testing-library/react-native';
import { Camera } from 'lucide-react-native';
import { Platform } from 'react-native';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from '../src/App';
import IconShowcase from '../src/IconShowcase';

// These assert on the native views `react-native-svg` creates, not on the props Lucide passes in.

type Host = ReturnType<typeof screen.getByTestId>;

const icon = (testID: string) => screen.getByTestId(testID, { includeHiddenElements: true });

/** The native shapes of an icon. `react-native-svg` wraps them in a single group. */
const shapes = (testID: string) => {
  const [group] = icon(testID).children as Host[];
  expect(group.type).toBe('RNSVGGroup');
  return group.children as Host[];
};

/** A solid color as `react-native-svg` hands it to the native side: ARGB, signed on Android. */
const solid = (argb: number) => ({
  type: 0,
  payload: Platform.OS === 'android' ? argb | 0 : argb,
});

beforeEach(() => {
  vi.spyOn(console, 'error');
});

afterEach(() => {
  expect(console.error).not.toHaveBeenCalled();
  vi.restoreAllMocks();
});

test('renders the default attributes on the native views', async () => {
  await render(<App />);

  expect(icon('static-icon').type).toBe(
    Platform.OS === 'android' ? 'RNSVGSvgViewAndroid' : 'RNSVGSvgView',
  );
  expect(icon('static-icon').props).toMatchObject({
    bbWidth: 24,
    bbHeight: 24,
    vbWidth: 24,
    vbHeight: 24,
    'aria-hidden': 'true',
  });
  expect(shapes('static-icon').map(({ type }) => type)).toEqual(['RNSVGPath', 'RNSVGCircle']);
});

test('applies custom props and provider values', async () => {
  await render(<App />);

  expect(icon('custom-icon').props).toMatchObject({ bbWidth: 48, bbHeight: 48 });
  expect(shapes('custom-icon')[0].props).toMatchObject({
    stroke: solid(0xffff0000),
    strokeWidth: 2,
  });

  expect(icon('provider-icon').props).toMatchObject({ bbWidth: 32, bbHeight: 32 });
  expect(shapes('provider-icon')[0].props).toMatchObject({
    stroke: solid(0xff800080),
    strokeWidth: 3,
  });
});

test('sets the stroke on every shape instead of relying on inheritance (#1478)', async () => {
  await render(<App />);

  for (const shape of shapes('static-icon')) {
    expect(shape.props.propList).toEqual(
      expect.arrayContaining(['fill', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin']),
    );
  }
});

test('renders aliases, subpath imports and custom icon nodes', async () => {
  await render(<App />);

  const paths = (testID: string) => shapes(testID).map(({ props }) => props.d);

  expect(paths('alias-icon')).toEqual(paths('canonical-icon'));
  expect(paths('subpath-icon')).toEqual(paths('static-icon'));
  expect(shapes('alias-subpath-icon').length).toBeGreaterThan(0);
  expect(paths('icon-node-icon')).toEqual(['M4 12h16']);
});

test('passes nonScalingStroke to the native shapes', async () => {
  await render(<App />);

  expect(shapes('non-scaling-icon')[0].props.vectorEffect).toBe(1);
  expect(shapes('labelled-icon')[0].props.vectorEffect).not.toBe(1);
});

test('calls onPress (#3877)', async () => {
  const onPress = vi.fn();
  await render(<IconShowcase onPress={onPress} />);

  await userEvent.press(icon('pressable-icon'));

  expect(onPress).toHaveBeenCalledTimes(1);
});

test('exposes an icon with an aria-label to assistive technology', async () => {
  await render(<App />);

  expect(screen.getByLabelText('Labelled circle')).toBe(icon('labelled-icon'));
});

// Known bug: `accessibilityLabel` doesn't count as an accessible name yet, so the icon stays
// hidden. Once #5251 is fixed this test reports an unexpected pass: change it to a plain `test`.
test.fails('exposes an icon with an accessibilityLabel (#5251)', async () => {
  await render(<Camera accessibilityLabel="Take a photo" />);

  expect(screen.getByLabelText('Take a photo')).toBeTruthy();
});
