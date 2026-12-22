import type { LucideConfig } from './types';

// Node resolves the root entry to CommonJS, but `icons/*` and `dynamic` to ESM. Module scope would
// give each build its own configuration, so it lives on `globalThis`, keyed by major version.
const CONFIG_KEY = Symbol.for('lucide-react.v2.config');

const store = globalThis as { [CONFIG_KEY]?: LucideConfig };
const emptyConfig: LucideConfig = {};

/**
 * Sets the default props of all Lucide icons.
 *
 * Call this once, before the first render. Each call replaces the previous configuration, and
 * `setLucideProps({})` restores the built-in defaults. It does not rerender icons.
 *
 * @param props The default props. Props set on an icon take precedence.
 */
export function setLucideProps(props: LucideConfig): void {
  store[CONFIG_KEY] = { ...props };
}

export const getLucideConfig = (): LucideConfig => store[CONFIG_KEY] ?? emptyConfig;
