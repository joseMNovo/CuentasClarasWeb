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

  // En iPadOS el user agent dice "Macintosh"; se distingue por el touch
  function isIOS() {
    return (
      /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
    );
  }

  function isMobileDevice() {
    if (isIOS()) return true;
    if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') {
      return navigator.userAgentData.mobile;
    }
    return /Android|Mobile/i.test(navigator.userAgent);
  }

  let deferredPrompt = null;
  let installButton = null;

  function createInstallButton(onClick) {
    const btn = document.createElement('button');
    btn.id = 'pwa-install-btn';
    btn.type = 'button';
    btn.textContent = 'Instalar aplicación';
    Object.assign(btn.style, {
      position: 'fixed',
      left: '50%',
      bottom: 'calc(40px + env(safe-area-inset-bottom, 0px))',
      transform: 'translateX(-50%)',
      zIndex: '10006',
      padding: '12px 20px',
      borderRadius: '24px',
      border: 'none',
      background: 'linear-gradient(135deg, #3aa0e8, #2a7fc0)',
      color: '#fff',
      fontWeight: '600',
      fontSize: '14px',
      fontFamily: 'inherit',
      whiteSpace: 'nowrap',
      boxShadow: '0 6px 20px rgba(58, 160, 232, 0.45)',
      cursor: 'pointer',
    });
    btn.addEventListener('click', onClick);
    document.body.appendChild(btn);
    return btn;
  }

  function showIOSInstructions() {
    const overlay = document.createElement('div');
    Object.assign(overlay.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '10007',
      background: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      padding: '16px',
      paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))',
    });

    const card = document.createElement('div');
    Object.assign(card.style, {
      width: '100%',
      maxWidth: '420px',
      background: '#282828',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '20px',
      padding: '24px',
      color: '#e8e8e8',
      fontFamily: 'inherit',
      fontSize: '15px',
      lineHeight: '1.5',
      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
    });
    card.innerHTML =
      '<div style="font-size:17px;font-weight:600;margin-bottom:12px;color:#fff">Instalar Cuentas Claras</div>' +
      '<ol style="margin:0 0 16px 20px;padding:0">' +
      '<li style="margin-bottom:8px">Tocá <b>Compartir</b> (el cuadrado con la flecha). En iOS 26 está dentro del menú <b>⋯</b>.</li>' +
      '<li>Elegí <b>Agregar a inicio</b>.</li>' +
      '</ol>' +
      '<div style="font-size:13px;color:#8a8a8a;margin-bottom:20px">Si lo abriste desde WhatsApp o Instagram, primero abrilo en Safari.</div>';

    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Entendido';
    Object.assign(close.style, {
      width: '100%',
      padding: '13px',
      border: '0',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, #3aa0e8, #2a7fc0)',
      color: '#fff',
      fontSize: '15px',
      fontWeight: '600',
      fontFamily: 'inherit',
      cursor: 'pointer',
    });
    close.addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) overlay.remove();
    });

    card.appendChild(close);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
  }

  // iOS no soporta beforeinstallprompt: el botón muestra cómo agregarla a inicio
  if (isIOS()) {
    installButton = createInstallButton(showIOSInstructions);
    return;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (!isMobileDevice()) return;
    if (!installButton) {
      installButton = createInstallButton(async () => {
        if (!deferredPrompt) return;
        installButton.style.display = 'none';
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
      });
    }
    installButton.style.display = 'block';
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (installButton) installButton.style.display = 'none';
  });
})();
