import { generateHydrationScript, renderToString, type JSX } from '@solidjs/web';
import type { Component } from 'solid-js';
import { toPascalCase } from '@lucide/shared';
import * as icons from '../../src/icons';
import Icon from '../../src/Icon';
import { LucideProvider } from '../../src/context';
import type { LucideIconData, LucideProps } from '../../src/types';
import { propCases, sampleIcons } from './cases';
import HydrationApp, { initialAppProps } from './HydrationApp';

export interface SsrCase {
  name: string;
  compiled: string;
  reference: string;
}

const withProvider = (
  provider: (typeof propCases)[string]['provider'],
  children: () => JSX.Element,
) => (provider ? <LucideProvider {...provider}>{children()}</LucideProvider> : children());

/**
 * Renders each sample icon with each prop case twice: through the generated component, and
 * through the run-time `Icon` component given the icon data `build-icons` produces.
 */
export function renderCases(iconData: Record<string, LucideIconData>): SsrCase[] {
  return sampleIcons.flatMap((iconName) => {
    const Component = icons[toPascalCase(iconName) as keyof typeof icons];

    return Object.entries(propCases).map(([caseName, { props, provider }]) => ({
      name: `${iconName}: ${caseName}`,
      compiled: renderToString(() => withProvider(provider, () => <Component {...props} />)),
      reference: renderToString(() =>
        withProvider(provider, () => (
          <Icon
            {...props}
            icon={iconData[iconName]}
          />
        )),
      ),
    }));
  });
}

type AnyIcon = Component<LucideProps & { icon?: LucideIconData }>;

/** Children passed to an icon, rendered the same way through both components. */
const childCases: Record<string, (Icon: AnyIcon, props: { icon?: LucideIconData }) => JSX.Element> =
  {
    'a title child': (Icon, props) => (
      <Icon {...props}>
        <title>Home</title>
      </Icon>
    ),
    'a labelled title child': (Icon, props) => (
      <Icon
        {...props}
        role="img"
        aria-labelledby="t"
      >
        <title id="t">Home</title>
      </Icon>
    ),
    'several children': (Icon, props) => (
      <Icon {...props}>
        <title>Home</title>
        <desc>A house</desc>
        <circle
          cx="12"
          cy="12"
          r="2"
        />
      </Icon>
    ),
    'a text child': (Icon, props) => <Icon {...props}>Home</Icon>,
    'an expression child': (Icon, props) => <Icon {...props}>{'Home & <garden>'}</Icon>,
    'a false child': (Icon, props) => <Icon {...props}>{false}</Icon>,
    'an undefined child': (Icon, props) => <Icon {...props}>{undefined}</Icon>,
    'children in a provider': (Icon, props) => (
      <LucideProvider nonScalingStroke>
        <Icon
          {...props}
          size={32}
        >
          <title>Home</title>
        </Icon>
      </LucideProvider>
    ),
  };

/** Renders each sample icon with each set of children through both components. */
export function renderChildCases(iconData: Record<string, LucideIconData>): SsrCase[] {
  return sampleIcons.flatMap((iconName) => {
    const Compiled = icons[toPascalCase(iconName) as keyof typeof icons] as AnyIcon;

    return Object.entries(childCases).map(([caseName, renderIcon]) => ({
      name: `${iconName}: ${caseName}`,
      compiled: renderToString(() => renderIcon(Compiled, {})),
      reference: renderToString(() => renderIcon(Icon as AnyIcon, { icon: iconData[iconName] })),
    }));
  });
}

export const renderHydrationApp = () => renderToString(() => <HydrationApp {...initialAppProps} />);

/** The bootstrap script a server page includes before hydration, without its `<script>` tag. */
export const renderHydrationScript = () =>
  /<script[^>]*>([\s\S]*?)<\/script>/.exec(generateHydrationScript())![1];
