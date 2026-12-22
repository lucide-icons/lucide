import { setLucideProps } from 'lucide-react';

// Default props for every icon. The Server Components and the browser bundle each load
// `lucide-react`, so both the page and the Client Component import this module.
setLucideProps({
  color: 'purple',
  size: 32,
  strokeWidth: 3,
});
