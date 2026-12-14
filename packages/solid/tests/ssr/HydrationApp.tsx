import {
  House,
  Grid3x3,
  BadgeInfo,
  Navigation2,
  Inbox,
  Binary,
  DatabaseArrowDown,
  LucideProvider,
  Icon,
} from '../../src/lucide-solid';
import { airVent } from '../testIconNodes';

export interface AppProps {
  size: number;
  color: string;
  class: string;
  nonScalingStroke: boolean;
  /** Rendered as a `<title>` child when set. */
  title?: string;
  /** Rendered as a `<desc>` child and as a text child. */
  label: string;
}

export const initialAppProps: AppProps = {
  size: 24,
  color: 'currentColor',
  class: 'initial',
  nonScalingStroke: false,
  label: 'initial',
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
      <Inbox
        role="img"
        aria-labelledby="inbox-title"
      >
        <title id="inbox-title">Inbox</title>
      </Inbox>
      <Binary nonScalingStroke={props.nonScalingStroke}>
        {props.title && <title>{props.title}</title>}
        <desc>{props.label}</desc>
      </Binary>
      <DatabaseArrowDown>{props.label}</DatabaseArrowDown>
      <Icon
        iconNode={airVent}
        class="icon-with-children"
      >
        <desc>{props.label}</desc>
      </Icon>
    </main>
  );
}
