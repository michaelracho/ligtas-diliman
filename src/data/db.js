// A small local database that follows the ERD in the proposal (User, Alert, Incident,
// Evacuation_Point, Responder, Response). Rows live in this browser's localStorage and
// every table is observable, so any open tab updates live when data changes.

import { useSyncExternalStore } from 'react';

const PREFIX = 'ligtas.v1.';

export const PK = {
  users: 'user_id',
  alerts: 'alert_id',
  incidents: 'incident_id',
  evacuation_points: 'point_id',
  responders: 'responder_id',
  responses: 'response_id',
};

const cache = {};
let counters = {};
let meta = {};
const listeners = new Set();

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    throw new Error('storage-full');
  }
}

function load() {
  for (const t of Object.keys(PK)) cache[t] = read(t, []);
  counters = read('counters', {});
  meta = read('meta', {});
}

load();

function emit() {
  listeners.forEach((l) => l());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Changes made in another tab arrive as storage events.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key.startsWith(PREFIX)) {
      load();
      emit();
    }
  });
}

export const db = {
  all: (table) => cache[table],
  get: (table, id) => cache[table].find((r) => r[PK[table]] === id) || null,
  insert(table, row) {
    const id = (counters[table] || 0) + 1;
    const full = { [PK[table]]: id, ...row };
    const next = [...cache[table], full];
    write(table, next);
    counters = { ...counters, [table]: id };
    write('counters', counters);
    cache[table] = next;
    emit();
    return full;
  },
  update(table, id, patch) {
    let updated = null;
    const next = cache[table].map((r) => {
      if (r[PK[table]] !== id) return r;
      updated = { ...r, ...patch };
      return updated;
    });
    if (!updated) return null;
    write(table, next);
    cache[table] = next;
    emit();
    return updated;
  },
  remove(table, id) {
    const next = cache[table].filter((r) => r[PK[table]] !== id);
    write(table, next);
    cache[table] = next;
    emit();
  },
  replaceAll(table, rows) {
    write(table, rows);
    cache[table] = rows;
    emit();
  },
};

export function getMeta(key, fallback) {
  return meta[key] === undefined ? fallback : meta[key];
}

export function setMeta(key, value) {
  meta = { ...meta, [key]: value };
  write('meta', meta);
  emit();
}

export function useTable(table) {
  return useSyncExternalStore(subscribe, () => cache[table]);
}

export function useMeta(key, fallback) {
  const m = useSyncExternalStore(subscribe, () => meta);
  return m[key] === undefined ? fallback : m[key];
}

// Wipes everything this app has stored on the device (demo reset / account deletion).
export function resetAll() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX)) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
  load();
  emit();
}
