#!/usr/bin/env node
'use strict';

const DiscordRPC = require('discord-rpc');

// À remplacer par ton Client ID Discord (discord.com/developers/applications)
const CLIENT_ID = process.env.DISCORD_CLIENT_ID || 'YOUR_DISCORD_CLIENT_ID';

const PUZZLE_LABELS = {
  '2x2':  '2x2x2',
  '3x3':  '3x3x3',
  '4x4':  '4x4x4',
  '5x5':  '5x5x5',
  '6x6':  '6x6x6',
  '7x7':  '7x7x7',
  'pyra': 'Pyraminx',
  'skewb':'Skewb',
  'sq1':  'Square-1',
  'minx': 'Megaminx',
  'clock':'Clock',
  'fto':  'FTO',
};

const STATE_LABELS = {
  idle:              'Sur le timer',
  timing:            'En train de timer',
  inspection:        'Inspection',
  drill:             'Entraînement d\'algos',
  review:            'Révision d\'algos',
  browsing_algos:    'Browse les algos',
  browsing_methods:  'Browse les méthodes',
  room:              'En salle compétitive',
};

// ─── Native Messaging (stdin/stdout) ────────────────────────────────────────

let inputBuffer = Buffer.alloc(0);

process.stdin.on('data', (chunk) => {
  inputBuffer = Buffer.concat([inputBuffer, chunk]);

  while (inputBuffer.length >= 4) {
    const msgLen = inputBuffer.readUInt32LE(0);
    if (inputBuffer.length < 4 + msgLen) break;

    const raw = inputBuffer.slice(4, 4 + msgLen).toString('utf8');
    inputBuffer = inputBuffer.slice(4 + msgLen);

    try {
      handleMessage(JSON.parse(raw));
    } catch (_e) {}
  }
});

process.stdin.on('end', () => process.exit(0));

function sendToExtension(msg) {
  const json = JSON.stringify(msg);
  const buf = Buffer.alloc(4 + Buffer.byteLength(json));
  buf.writeUInt32LE(Buffer.byteLength(json), 0);
  buf.write(json, 4);
  process.stdout.write(buf);
}

// ─── Discord RPC ─────────────────────────────────────────────────────────────

DiscordRPC.register(CLIENT_ID);
const rpc = new DiscordRPC.Client({ transport: 'ipc' });

let connected = false;
let pendingPayload = null;
let reconnectTimer = null;

function buildActivity(payload) {
  const puzzleKey   = payload.puzzle || '3x3';
  const puzzleLabel = PUZZLE_LABELS[puzzleKey] || puzzleKey;
  const stateLabel  = STATE_LABELS[payload.state] || 'Sur l\'app';

  const activity = {
    details:        stateLabel,
    state:          puzzleLabel + (payload.sessionName ? ` — ${payload.sessionName}` : ''),
    largeImageKey:  `puzzle_${puzzleKey}`,
    largeImageText: puzzleLabel,
    smallImageKey:  'scm_logo',
    smallImageText: 'Speedcube Master',
    buttons: [
      { label: 'Ouvrir Speedcube Master', url: 'https://speedcubemaster.app' },
    ],
    instance: false,
  };

  if (payload.state === 'timing' && payload.startTime) {
    activity.startTimestamp = new Date(payload.startTime);
  } else if (payload.state === 'inspection') {
    // 15 s WCA inspection countdown
    activity.endTimestamp = new Date(Date.now() + 15_000);
  } else if (payload.sessionStart) {
    activity.startTimestamp = new Date(payload.sessionStart);
  }

  return activity;
}

async function updatePresence(payload) {
  if (!connected) { pendingPayload = payload; return; }
  try {
    await rpc.setActivity(buildActivity(payload));
  } catch (_e) {}
}

async function clearPresence() {
  if (!connected) { pendingPayload = null; return; }
  try { await rpc.clearActivity(); } catch (_e) {}
}

function handleMessage(msg) {
  if (msg.type === 'SCM_RPC_UPDATE') updatePresence(msg.payload);
  else if (msg.type === 'SCM_RPC_CLEAR') clearPresence();
}

rpc.on('ready', async () => {
  connected = true;
  sendToExtension({ type: 'connected' });
  if (pendingPayload) {
    await updatePresence(pendingPayload);
    pendingPayload = null;
  }
});

rpc.on('disconnected', () => {
  connected = false;
  scheduleReconnect();
});

function scheduleReconnect() {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;
    try { await rpc.login({ clientId: CLIENT_ID }); } catch (_e) { scheduleReconnect(); }
  }, 10_000);
}

rpc.login({ clientId: CLIENT_ID }).catch(scheduleReconnect);
