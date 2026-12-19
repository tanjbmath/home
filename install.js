(() => {
  const button = document.querySelector('#install-app');
  const help = document.querySelector('#install-help');
  const steps = document.querySelector('#install-steps');
  const standalone = matchMedia('(display-mode: standalone)');
  let pendingPrompt;
  let installedHere = false;
  const update = () => {
    button.hidden = standalone.matches || navigator.standalone === true || installedHere;
  };
  update();
  standalone.addEventListener('change', update);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pendingPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    installedHere = true;
    pendingPrompt = undefined;
    update();
  });
  const showHelp = () => {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    steps.textContent = ios
      ? 'Open this page in Safari. Tap Share, then Add to Home Screen. If shown, turn on Open as Web App, then tap Add.'
      : /Android/.test(ua)
        ? 'Open this page in Chrome, then tap ⋮ → Add to Home screen → Install. Some browsers label the option Install app.'
        : 'Check your browser’s address bar or menu for Install Project Arcade or Install this page as an app. On Mac Safari, choose File → Add to Dock.';
    help.showModal();
  };
  help.addEventListener('close', () => { if (!button.hidden) button.focus(); });
  button.addEventListener('click', async () => {
    if (!pendingPrompt) {
      showHelp();
      return;
    }
    const prompt = pendingPrompt;
    pendingPrompt = undefined;
    button.disabled = true;
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === 'accepted') {
        installedHere = true;
        update();
      }
    } catch {
      showHelp();
    } finally {
      button.disabled = false;
    }
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      // A browser that blocks service workers can still use the online showcase.
    });
  }
})();
