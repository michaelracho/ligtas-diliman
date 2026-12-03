// Shared "where am I" state. Uses GPS when the user allows it; otherwise falls back to the
// campus centre, and the user can also tap the map to place themselves manually.

import { useSyncExternalStore } from 'react';
import { CAMPUS_CENTER } from '../data/geo';

let state = { pos: { ...CAMPUS_CENTER }, source: 'default', status: 'idle', accuracy: null };
const subs = new Set();
let watchId = null;

function set(patch) {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
}

export function requestLocation() {
  if (!('geolocation' in navigator)) {
    set({ status: 'unsupported' });
    return;
  }
  if (watchId !== null) return;
  set({ status: 'asking' });
  watchId = navigator.geolocation.watchPosition(
    (p) => {
      if (state.source === 'manual') return;
      set({
        pos: { lat: p.coords.latitude, lng: p.coords.longitude },
        accuracy: p.coords.accuracy,
        source: 'gps',
        status: 'ok',
      });
    },
    (err) => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      watchId = null;
      set({ status: err.code === 1 ? 'denied' : 'error' });
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
  );
}

export function setManualLocation(pos) {
  set({ pos, source: 'manual', status: 'ok', accuracy: null });
}

export function resumeGps() {
  set({ source: state.status === 'ok' ? 'gps' : 'default' });
  requestLocation();
}

export function useLocation({ ask = false } = {}) {
  const snap = useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => state,
  );
  // Ask once on mount when the page needs the user's position.
  if (ask && snap.status === 'idle') queueMicrotask(requestLocation);
  return snap;
}
