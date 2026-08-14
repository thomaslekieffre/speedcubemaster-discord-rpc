'use strict';

// Signale à la page que l'extension est active
window.postMessage({ type: 'SCM_RPC_READY' }, '*');

// Relaie les messages page → extension background
window.addEventListener('message', (event) => {
  if (event.source !== window) return;
  const type = event.data?.type;
  if (type === 'SCM_RPC_PING') {
    window.postMessage({ type: 'SCM_RPC_READY' }, '*');
    return;
  }
  if (type !== 'SCM_RPC_UPDATE' && type !== 'SCM_RPC_CLEAR') return;
  chrome.runtime.sendMessage(event.data);
});
