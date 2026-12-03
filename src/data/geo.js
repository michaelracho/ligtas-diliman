// Geometry helpers shared by the map, routing and dispatch code.

// Quezon Hall / Oblation, UP Diliman. Used as the default position and as the weather location.
export const CAMPUS_CENTER = { lat: 14.6538, lng: 121.0685 };

// Beyond this distance from the campus centre we tell the user they are outside UP Diliman.
export const CAMPUS_RADIUS_M = 2600;

const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;

export function haversine(a, b) {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export function compassTo(a, b) {
  const y = Math.sin(toRad(b.lng - a.lng)) * Math.cos(toRad(b.lat));
  const x =
    Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) -
    Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(toRad(b.lng - a.lng));
  const brg = (toDeg(Math.atan2(y, x)) + 360) % 360;
  return COMPASS[Math.round(brg / 45) % 8];
}

export function formatDistance(m) {
  if (m == null || Number.isNaN(m)) return '-';
  if (m < 1000) return `${Math.max(10, Math.round(m / 10) * 10)} m`;
  return `${(m / 1000).toFixed(1)} km`;
}

// Returns { value, unit } so callers can localise the unit word.
export function splitDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return { minutes: 0, seconds: s };
  return { minutes: Math.floor(s / 60), seconds: s % 60 };
}

export function polylineLength(coords) {
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += haversine({ lat: coords[i - 1][0], lng: coords[i - 1][1] }, { lat: coords[i][0], lng: coords[i][1] });
  }
  return total;
}

// Point at a fraction (0..1) of the total length of a [lat, lng] polyline.
export function pointAlong(coords, fraction) {
  if (!coords || coords.length === 0) return null;
  if (coords.length === 1 || fraction <= 0) return { lat: coords[0][0], lng: coords[0][1] };
  if (fraction >= 1) {
    const last = coords[coords.length - 1];
    return { lat: last[0], lng: last[1] };
  }
  const segs = [];
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    const d = haversine({ lat: coords[i - 1][0], lng: coords[i - 1][1] }, { lat: coords[i][0], lng: coords[i][1] });
    segs.push(d);
    total += d;
  }
  if (total === 0) return { lat: coords[0][0], lng: coords[0][1] };
  let target = total * fraction;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const f = segs[i] === 0 ? 0 : Math.min(1, target / segs[i]);
      const a = coords[i];
      const b = coords[i + 1];
      return { lat: a[0] + (b[0] - a[0]) * f, lng: a[1] + (b[1] - a[1]) * f };
    }
    target -= segs[i];
  }
  const last = coords[coords.length - 1];
  return { lat: last[0], lng: last[1] };
}

export function nearestOf(from, items, getPos = (x) => ({ lat: x.lat, lng: x.lng })) {
  let best = null;
  let bestD = Infinity;
  for (const item of items) {
    const d = haversine(from, getPos(item));
    if (d < bestD) {
      best = item;
      bestD = d;
    }
  }
  return best ? { item: best, distance: bestD } : null;
}
