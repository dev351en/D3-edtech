import {useEffect, useState} from 'react';

declare const __PORTAL_RELEASE__: string;

export function ReleaseNotice() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    let active = true;
    let lastCheck = 0;
    async function check() {
      if (document.hidden || Date.now() - lastCheck < 15000) return;
      lastCheck = Date.now();
      try {
        const response = await fetch('/release.json', {cache: 'no-store'});
        if (!response.ok) return;
        const {release} = await response.json();
        if (active && typeof release === 'string' && release !== __PORTAL_RELEASE__) {
          setAvailable(true);
          if ('serviceWorker' in navigator) {
            const registration = await navigator.serviceWorker.getRegistration();
            await registration?.update();
          }
        }
      } catch {
        // An offline device keeps using its current release.
      }
    }
    void check();
    const timer = window.setInterval(check, 60000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    window.addEventListener('online', check);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
      window.removeEventListener('online', check);
    };
  }, []);
  if (!available) return null;
  return <aside role="status" className="fixed top-2 inset-x-2 z-[9999] mx-auto flex w-fit max-w-full items-center gap-3 rounded-lg border bg-background px-4 py-2 text-sm text-foreground shadow-lg">
    <span>New version available. Finish your current work first.</span>
    <button className="shrink-0 text-primary underline" onClick={() => location.reload()}>Refresh to update</button>
  </aside>;
}
