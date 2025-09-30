 
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('../app.js')
      .then(() => updateStatus('Service Worker registered'))
      .catch(() => updateStatus('Service Worker failed'));
  });
}

 
let deferredPrompt;
const installBtn = document.getElementById('installBtn');

 
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = 'block';
  updateStatus('App can be installed');
});

 
installBtn.addEventListener('click', () => {
  installBtn.style.display = 'none';
  if (deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choice) => {
      updateStatus(
        choice.outcome === 'accepted' ? 'App installed' : 'Install dismissed'
      );
      deferredPrompt = null;
    });
  }
});

 
window.addEventListener('appinstalled', () => {
  updateStatus('App installed successfully!');
  installBtn.style.display = 'none';
});

 
window.addEventListener('load', () => {
  if (window.matchMedia('(display-mode: standalone)').matches) {
    updateStatus('Running in standalone mode');
    installBtn.style.display = 'none';
  }
});

 
window.addEventListener('online', () => updateStatus('You are online'));
window.addEventListener('offline', () => updateStatus('You are offline'));

 
window.addEventListener('DOMContentLoaded', () => {
  updateStatus(navigator.onLine ? 'You are online' : 'You are offline');
});


function updateStatus(msg) {
  const status = document.getElementById('status');
  if (status) status.textContent = msg;
}
