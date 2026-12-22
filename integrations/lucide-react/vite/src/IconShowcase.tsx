import { Camera, House, Pen, setLucideProps } from 'lucide-react';
import Droplet from 'lucide-react/icons/droplet';
import Edit2 from 'lucide-react/dist/esm/icons/edit-2.mjs';
import { DynamicIcon } from 'lucide-react/dynamic';

// Default props for every icon. They are read when an icon renders, so set them before that.
setLucideProps({
  color: 'purple',
  size: 32,
  strokeWidth: 3,
});

export default function IconShowcase() {
  return (
    <main aria-label="Lucide integration">
      <Camera data-testid="static-icon" />
      <Droplet
        data-testid="custom-icon"
        className="consumer-icon"
        color="red"
        size={48}
        strokeWidth={4}
        nonScalingStroke
      />
      <House data-testid="global-icon" />
      <Pen data-testid="alias-icon" />
      <Edit2 data-testid="canonical-icon" />
      <Camera
        data-testid="shape-icon"
        renderShape={(shape) =>
          shape.tag === 'circle' ? <g data-testid="lens">{shape.element}</g> : undefined
        }
      />
      <DynamicIcon
        aria-label="Dynamic circle"
        data-testid="dynamic-icon"
        name="circle"
      />
    </main>
  );
}
