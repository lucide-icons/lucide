'use client';

import { Camera, Droplet, Edit2, House, Pen } from 'lucide-react';
import { DynamicIcon } from 'lucide-react/dynamic';
import './lucideDefaults';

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
