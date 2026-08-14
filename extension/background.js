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

chrome.runtime.onMessage.addListener((message) => {
  if (port) {
    port.postMessage(message);
  } else {
    if (pending.length < 20) pending.push(message);
  }
});
