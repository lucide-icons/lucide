/** Default props for every Lucide icon, set with `setLucideProps`. */
export type LucideGlobalProps = {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  className?: string;
  /** Replaces the `lucide` class. The `lucide-<name>` classes are kept. */
  defaultClass?: string;
};

// The defaults live on `globalThis`, not in this module. A runtime can load this module more than
// once: Node resolves `lucide-react` to the CommonJS bundle and `lucide-react/icons/*` to ESM.
const storeKey = Symbol.for('lucide-react.props');

type LucideStore = { [storeKey]?: LucideGlobalProps };

const noProps: LucideGlobalProps = {};

/**
 * Sets the default props for all Lucide icons. Props passed to an icon override these, and class
 * names are merged.
 *
 * Call it once, before the first icon renders. The values are read when an icon renders, so
 * icons that are already on the page keep their values until they render again. Each call replaces
 * the previous values, so `setLucideProps({})` resets them.
 *
 * The defaults are shared by everything in the runtime. On a server that includes all requests, so
 * use props or CSS variables for styling that depends on the request. With server rendering, call
 * it with the same values on the server and in the browser.
 *
 * @param props Default icon props.
 */
export function setLucideProps(props: LucideGlobalProps): void {
  (globalThis as LucideStore)[storeKey] = { ...props };
}

export const getLucideProps = (): LucideGlobalProps =>
  (globalThis as LucideStore)[storeKey] ?? noProps;
