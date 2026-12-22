import { Camera, Leaf } from 'lucide-react';
import IconShowcase from './IconShowcase';
import './lucideDefaults';

// This page is a Server Component: these icons and the `renderShape` callback run on the server,
// without a client boundary.
export default function Page() {
  return (
    <>
      <Leaf data-testid="server-icon" />
      <Camera
        data-testid="server-shape-icon"
        renderShape={({ tag }) => (tag === 'circle' ? null : undefined)}
      />
      <IconShowcase />
    </>
  );
}
