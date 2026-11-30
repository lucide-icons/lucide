import {
  House,
  Grid3x3,
  BadgeInfo,
  Navigation2,
  LucideProvider,
  Icon,
} from '../../src/lucide-solid';
import { airVent } from '../testIconNodes';

export interface AppProps {
  size: number;
  color: string;
  class: string;
  nonScalingStroke: boolean;
}

export const initialAppProps: AppProps = {
  size: 24,
  color: 'currentColor',
  class: 'initial',
  nonScalingStroke: false,
};

/** Rendered on the server by the global setup, then hydrated in `hydration.spec.tsx`. */
export default function HydrationApp(props: AppProps) {
  return (
    <main>
      <House
        size={props.size}
        color={props.color}
        class={props.class}
        nonScalingStroke={props.nonScalingStroke}
      />
      <p>between icons</p>
      <Grid3x3 aria-label="Grid" />
      <LucideProvider strokeWidth={1}>
        <BadgeInfo size={props.size} />
        <Navigation2 />
      </LucideProvider>
      <Icon
        iconNode={airVent}
        size={props.size}
      />
    </main>
  );
}
