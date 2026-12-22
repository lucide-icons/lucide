/** Default props for every Lucide icon, set with `setLucideProps`. */
export type LucideGlobalProps = {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  nonScalingStroke?: boolean;
  className?: string;
};

let globalProps: LucideGlobalProps = {};

/**
 * Sets the default props for all Lucide icons. Props passed to an icon override these.
 *
 * Call it once, before the first icon renders. The values are read when an icon renders, so
 * icons that are already on the page do not update. Each call replaces the previous values.
 * With React Server Components, call it in the server and in the client bundle.
 *
 * @param props Default icon props.
 */
export function setLucideProps(props: LucideGlobalProps): void {
  globalProps = { ...props };
}

export const getLucideProps = (): LucideGlobalProps => globalProps;
