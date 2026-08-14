/**
 * Intégration Discord Rich Presence pour Speedcube Master.
 * Copier ce fichier dans speedcube-master/src/lib/discord-rpc.ts
 *
 * Usage dans le timer :
 *   import { updateDiscordPresence, clearDiscordPresence } from '@/lib/discord-rpc'
 *
 *   // Au démarrage du chrono
 *   updateDiscordPresence({ state: 'timing', puzzle: '3x3', sessionName: 'Morning', startTime: Date.now() })
 *
 *   // À l'arrêt
 *   updateDiscordPresence({ state: 'idle', puzzle: '3x3', sessionName: 'Morning', sessionStart: sessionStartTs })
 *
 *   // En quittant la page
 *   clearDiscordPresence()
 */

export type DiscordRpcState =
  | 'idle'
  | 'timing'
  | 'inspection'
  | 'drill'
  | 'review'
  | 'browsing_algos'
  | 'browsing_methods'
  | 'room';

export type PuzzleType =
  | '2x2' | '3x3' | '4x4' | '5x5' | '6x6' | '7x7'
  | 'pyra' | 'skewb' | 'sq1' | 'minx' | 'clock' | 'fto';

export interface DiscordRpcPayload {
  state: DiscordRpcState;
  puzzle?: PuzzleType;
  sessionName?: string;
  /** timestamp ms — pour afficher le chrono "depuis X" */
  startTime?: number;
  /** timestamp ms — début de session, affiché quand on n'est pas en train de timer */
  sessionStart?: number;
}

// L'extension injecte SCM_RPC_READY au chargement de la page
let extensionReady = false;

if (typeof window !== 'undefined') {
  window.addEventListener('message', (e) => {
    if (e.data?.type === 'SCM_RPC_READY') extensionReady = true;
  });
}

export function updateDiscordPresence(payload: DiscordRpcPayload): void {
  if (typeof window === 'undefined' || !extensionReady) return;
  window.postMessage({ type: 'SCM_RPC_UPDATE', payload }, '*');
}

export function clearDiscordPresence(): void {
  if (typeof window === 'undefined' || !extensionReady) return;
  window.postMessage({ type: 'SCM_RPC_CLEAR' }, '*');
}

/** Retourne true si l'extension est détectée (utile pour afficher un badge UI) */
export function isDiscordRpcAvailable(): boolean {
  return extensionReady;
}
