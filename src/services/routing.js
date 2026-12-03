// Routing on real roads and paths using the public OpenStreetMap routing servers.
// If the service cannot be reached we fall back to a straight-line estimate and say so.

import { haversine } from '../data/geo';

const cache = new Map();

export const WALK_SPEED = 1.33; // m/s, about 4.8 km/h

const ENDPOINTS = {
  foot: ['https://routing.openstreetmap.de/routed-foot/route/v1/driving'],
  car: ['https://routing.openstreetmap.de/routed-car/route/v1/driving', 'https://router.project-osrm.org/route/v1/driving'],
};

async function fetchWithTimeout(url, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

const key = (a, b, mode) => `${mode}:${a.lat.toFixed(5)},${a.lng.toFixed(5)}>${b.lat.toFixed(5)},${b.lng.toFixed(5)}`;

export async function getRoute(from, to, mode = 'foot', timeoutMs = 4500) {
  const k = key(from, to, mode);
  if (cache.has(k)) return cache.get(k);

  for (const base of ENDPOINTS[mode]) {
    try {
      const res = await fetchWithTimeout(
        `${base}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`,
        timeoutMs,
      );
      if (!res.ok) continue;
      const data = await res.json();
      const route = data.routes?.[0];
      if (!route) continue;
      const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      // Make sure the line really starts and ends at the requested points.
      coords.unshift([from.lat, from.lng]);
      coords.push([to.lat, to.lng]);
      const result = { coords, distance: route.distance, source: 'road' };
      cache.set(k, result);
      return result;
    } catch {
      // try the next endpoint
    }
  }
  return estimateRoute(from, to);
}

export function estimateRoute(from, to) {
  return {
    coords: [
      [from.lat, from.lng],
      [to.lat, to.lng],
    ],
    // Roads are rarely straight, so pad the straight-line distance.
    distance: haversine(from, to) * 1.3,
    source: 'estimate',
  };
}
