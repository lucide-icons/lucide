import { generateHydrationScript, renderToString, type JSX } from '@solidjs/web';
import { toPascalCase } from '@lucide/shared';
import * as icons from '../../src/icons';
import Icon from '../../src/Icon';
import { LucideProvider } from '../../src/context';
import type { LucideIconData } from '../../src/types';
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

export const renderHydrationApp = () => renderToString(() => <HydrationApp {...initialAppProps} />);

/** The bootstrap script a server page includes before hydration, without its `<script>` tag. */
export const renderHydrationScript = () =>
  /<script[^>]*>([\s\S]*?)<\/script>/.exec(generateHydrationScript())![1];
