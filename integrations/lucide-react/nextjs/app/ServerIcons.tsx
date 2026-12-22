import { Anchor, CircleAlert, Icon } from 'lucide-react';

/** A Server Component. No client component uses these icons, so they need no JavaScript. */
export default function ServerIcons() {
  return (
    <section aria-label="Server icons">
      <Anchor data-testid="server-icon" />
      <Icon
        data-testid="server-custom-icon"
        icon={{ name: 'custom', node: [['path', { d: 'M4 12h16' }]] }}
      />
      <CircleAlert
        data-testid="server-shape-icon"
        renderShape={({ tag, props }) =>
          tag === 'circle' ? (
            <circle
              {...props}
              fill="gold"
            />
          ) : undefined
        }
      />
    </section>
  );
}
