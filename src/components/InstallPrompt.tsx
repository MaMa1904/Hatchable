'use client';
import { useEffect, useState } from 'react';

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

export default function InstallPrompt() {
  const [show, setShow] = useState(false);
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    // Already opened as an installed app, or closed earlier in this visit
    const installed = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone;
    if (installed || sessionStorage.getItem('install-closed')) return;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1));
    setShow(true);
    const ready = (e: Event) => { e.preventDefault(); setEvent(e as InstallEvent); };
    const done = () => setShow(false);
    window.addEventListener('beforeinstallprompt', ready);
    window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('beforeinstallprompt', ready); window.removeEventListener('appinstalled', done); };
  }, []);

  if (!show) return null;
  const close = () => { sessionStorage.setItem('install-closed', '1'); setShow(false); };
  const install = async () => {
    if (!event) return;
    await event.prompt();
    const { outcome } = await event.userChoice;
    setEvent(null);
    if (outcome === 'accepted') close();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Install Hatchable" className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/70 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center text-slate-900 shadow-2xl space-y-3">
        <p className="text-5xl" aria-hidden>🐣</p>
        <h2 className="text-xl font-medium">Get the Hatchable app</h2>
        <p>Add it to your home screen. It opens like an app and works offline.</p>
        {event ? (
          <button autoFocus className="w-full rounded-full bg-indigo-700 py-3 text-white cursor-pointer" onClick={install}>Install app</button>
        ) : ios ? (
          <p className="rounded-xl bg-indigo-50 p-3 text-left">1. Open this page in <b>Safari</b>.<br />2. Tap the <b>Share</b> button.<br />3. Tap <b>Add to Home Screen</b>.</p>
        ) : (
          <p className="rounded-xl bg-indigo-50 p-3 text-left">Open your browser menu (<b>⋮</b> or <b>☰</b>), then tap <b>Install app</b> or <b>Add to Home screen</b>.<br />Opened from WhatsApp or Instagram? Choose <b>Open in Chrome</b> first.</p>
        )}
        <button className="underline cursor-pointer" onClick={close}>Continue in browser</button>
      </div>
    </div>
  );
}
