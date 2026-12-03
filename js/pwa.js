(function () {
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  if (isStandalone) return;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.error('No se pudo registrar el service worker:', err);
      });
    });
  }

  function isMobileDevice() {
    if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') {
      return navigator.userAgentData.mobile;
    }
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  }

  let deferredPrompt = null;
  let installButton = null;

  function createInstallButton() {
    const btn = document.createElement('button');
    btn.id = 'pwa-install-btn';
    btn.type = 'button';
    btn.textContent = 'Instalar aplicación';
    Object.assign(btn.style, {
      position: 'fixed',
      left: '50%',
      bottom: '20px',
      transform: 'translateX(-50%)',
      zIndex: '10006',
      padding: '12px 20px',
      borderRadius: '24px',
      border: 'none',
      background: 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)',
      color: '#fff',
      fontWeight: '600',
      fontSize: '14px',
      fontFamily: 'inherit',
      boxShadow: '0 6px 20px rgba(52, 152, 219, 0.45)',
      cursor: 'pointer',
      display: 'none',
    });
    btn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      btn.style.display = 'none';
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    });
    document.body.appendChild(btn);
    return btn;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (!isMobileDevice()) return;
    if (!installButton) installButton = createInstallButton();
    installButton.style.display = 'block';
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (installButton) installButton.style.display = 'none';
  });
})();
