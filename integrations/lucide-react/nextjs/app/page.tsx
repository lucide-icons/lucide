import { Leaf } from 'lucide-react';
import IconShowcase from './IconShowcase';

// This page is a Server Component: the icon renders on the server, without a client boundary.
export default function Page() {
  return (
    <>
      <Leaf data-testid="server-icon" />
      <IconShowcase />
    </>
  );
}
