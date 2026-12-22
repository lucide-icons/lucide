import type { ReactNode } from 'react';
import './lucide-config';
import LucideConfig from './LucideConfig';

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <LucideConfig />
        {children}
      </body>
    </html>
  );
}
