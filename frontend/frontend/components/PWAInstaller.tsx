'use client';
import { useEffect, useState } from 'react';

export default function PWAInstaller() {
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(() => console.log('✅ SW registered'))
        .catch((e) => console.log('SW registration failed:', e));
    }

    // Capture install prompt
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
      // Show banner after 30s if not dismissed
      setTimeout(() => setShowBanner(true), 30000);
    };

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true);
    }

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => { setInstalled(true); setShowBanner(false); });

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  async function handleInstall() {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstalled(true);
    setShowBanner(false);
    setInstallPrompt(null);
  }

  if (installed || !showBanner || !installPrompt) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-80 z-50">
      <div className="bg-[var(--bg2)] border border-sky-500/30 rounded-2xl p-4 shadow-2xl flex items-start gap-3">
        <div className="text-3xl flex-shrink-0">⚡</div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm mb-0.5">Install QuizUp English</p>
          <p className="text-xs text-gray-400 mb-3">Add to home screen for the best experience — works offline!</p>
          <div className="flex gap-2">
            <button
              onClick={handleInstall}
              className="flex-1 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold py-2 rounded-xl transition-colors"
            >
              Install App
            </button>
            <button
              onClick={() => setShowBanner(false)}
              className="text-xs text-gray-400 hover:text-white transition-colors px-2"
            >
              Later
            </button>
          </div>
        </div>
        <button onClick={() => setShowBanner(false)} className="text-gray-500 hover:text-white text-lg flex-shrink-0">×</button>
      </div>
    </div>
  );
}
