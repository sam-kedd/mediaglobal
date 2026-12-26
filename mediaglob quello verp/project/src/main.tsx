import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then((registration) => { void registration.update(); }).catch(() => {});
  });
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

window.addEventListener('beforeinstallprompt', (e: Event) => {
  e.preventDefault();
  deferredPrompt = e as BeforeInstallPromptEvent;
  showInstallBanner();
});

function showInstallBanner() {
  if (document.getElementById('pwa-install-banner')) return;
  const banner = document.createElement('div');
  banner.id = 'pwa-install-banner';
  banner.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;max-width:560px;margin:0 auto;">
      <img src="/Screenshot_20261106_183830_cn_wps_moffice_eng_PDFReader1.jpg" alt="MediaGlobal" style="width:36px;height:36px;border-radius:8px;object-fit:cover;" />
      <div style="flex:1;">
        <strong style="display:block;font-size:14px;color:#fff;">Installa MediaGlobal</strong>
        <span style="font-size:13px;color:rgba(255,255,255,.7);">Aggiungi l'app alla schermata home per un accesso rapido</span>
      </div>
    </div>
    <div style="display:flex;gap:8px;">
      <button id="pwa-install-yes" style="background:#e30613;color:#fff;border:none;padding:10px 18px;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;">Installa</button>
      <button id="pwa-install-no" style="background:transparent;color:rgba(255,255,255,.7);border:none;padding:10px 12px;font-size:14px;cursor:pointer;">Più tardi</button>
    </div>
  `;
  Object.assign(banner.style, {
    position: 'fixed',
    bottom: '20px',
    left: '20px',
    right: '20px',
    background: '#0f172a',
    color: '#fff',
    padding: '16px 20px',
    borderRadius: '14px',
    boxShadow: '0 8px 32px rgba(0,0,0,.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: '99999',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    maxWidth: '640px',
    margin: '0 auto',
    gap: '16px',
  } as CSSStyleDeclaration);
  document.body.appendChild(banner);

  document.getElementById('pwa-install-yes')?.addEventListener('click', async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    }
    banner.remove();
  });
  document.getElementById('pwa-install-no')?.addEventListener('click', () => banner.remove());
}
