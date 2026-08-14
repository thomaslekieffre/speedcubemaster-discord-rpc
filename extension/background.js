'use strict';

const HOST_NAME = 'com.speedcubemaster.discord_rpc';
const RECONNECT_DELAY_MS = 5000;

let port = null;
let pending = [];

function connect() {
  try {
    port = chrome.runtime.connectNative(HOST_NAME);

    port.onMessage.addListener((_msg) => {
      // réservé pour de futurs ACK du host
    });

    port.onDisconnect.addListener(() => {
      port = null;
      setTimeout(connect, RECONNECT_DELAY_MS);
    });

    // vide la file d'attente
    for (const msg of pending) port.postMessage(msg);
    pending = [];
  } catch (_e) {
    setTimeout(connect, RECONNECT_DELAY_MS);
  }
}

connect();

const MATCH_PATTERNS = [
  /^https?:\/\/speedcubemaster\.app\//,
  /^https?:\/\/[^/]+\.speedcubemaster\.app\//,
  /^http:\/\/localhost:3000\//,
];

function isSCMUrl(url) {
  return url && MATCH_PATTERNS.some(r => r.test(url));
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && isSCMUrl(tab.url)) {
    chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] })
      .then(() => console.log('[SCM-RPC] content.js injected in tab', tabId))
      .catch(e => console.log('[SCM-RPC] inject failed:', e.message));
  }
});

chrome.runtime.onMessage.addListener((message) => {
  if (port) {
    port.postMessage(message);
  } else {
    if (pending.length < 20) pending.push(message);
  }
});
