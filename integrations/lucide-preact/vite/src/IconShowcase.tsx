import {
  Camera,
  Circle,
  Droplet,
  Edit2,
  House,
  Icon,
  LucideProvider,
  Pen,
  type LucideIconNode,
} from 'lucide-preact';

const customIconNode: LucideIconNode[] = [['path', { d: 'M4 12h16' }]];

export default function IconShowcase() {
  return (
    <main aria-label="Lucide integration">
      <Camera data-testid="static-icon" />
      <Droplet
        data-testid="custom-icon"
        class="consumer-icon"
        color="red"
        size={48}
        strokeWidth={4}
        absoluteStrokeWidth
      />
      <LucideProvider
        color="purple"
        size={32}
        strokeWidth={3}
      >
        <House data-testid="provider-icon" />
      </LucideProvider>
      <Pen data-testid="alias-icon" />
      <Edit2 data-testid="canonical-icon" />
      <Icon
        data-testid="icon-node-icon"
        iconNode={customIconNode}
      />
      <Circle
        aria-label="Labelled circle"
        data-testid="labelled-icon"
      />
    </main>
  );
}
