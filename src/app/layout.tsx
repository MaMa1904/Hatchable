import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import InstallPrompt from '@/components/InstallPrompt';
export const metadata: Metadata = { title: 'Hatchable', manifest: '/manifest.webmanifest', icons: { icon: '/icon-192.png', apple: '/icon-192.png' }, description: 'Plan tomorrow, offline.' };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body suppressHydrationWarning>{children}<InstallPrompt /></body></html>;
}
