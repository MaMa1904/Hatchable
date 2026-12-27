import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
export const metadata: Metadata = { title: 'Hatchable', manifest: '/manifest.webmanifest', description: 'Plan tomorrow, offline.' };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body suppressHydrationWarning>{children}</body></html>;
}
