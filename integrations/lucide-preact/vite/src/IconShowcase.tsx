import { Camera, Circle, Droplet, Edit2, House, LucideProvider, Mail, Pen } from 'lucide-preact';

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
        nonScalingStroke
      />
      <LucideProvider
        color="purple"
        size={32}
        strokeWidth={3}
      >
        <House data-testid="provider-icon" />
        <House
          data-testid="provider-override-icon"
          color="blue"
          size={16}
        />
      </LucideProvider>
      <Pen data-testid="alias-icon" />
      <Edit2 data-testid="canonical-icon" />
      <Mail data-testid="children-icon">
        <circle
          data-testid="badge"
          r="3"
          cx="21"
          cy="5"
          stroke="none"
          fill="red"
        />
      </Mail>
      <Circle
        aria-label="Labelled circle"
        data-testid="labelled-icon"
      />
    </main>
  );
}
