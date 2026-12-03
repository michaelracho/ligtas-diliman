// Hazard monitoring (DFD process 2.0): capture environmental feeds, store hazard records,
// broadcast alerts.
//
// Sources (both free, no API key):
//   - Open-Meteo for current conditions and the next hours of rain and wind at the campus.
//   - USGS for recent earthquakes near Metro Manila.
//
// PAGASA does not offer a public API, so wind and rainfall advisories here are DERIVED from the
// forecast using PAGASA's own thresholds. They are not official signals; the UI says so and
// links to PAGASA.

import { useSyncExternalStore } from 'react';
import { CAMPUS_CENTER } from '../data/geo';
import { db } from '../data/db';
import { notifyAlert } from './notify';

// PAGASA Tropical Cyclone Wind Signal thresholds (km/h): No.1 39-61, 2 62-88, 3 89-117, 4 118-184, 5 185+
const WIND_THRESHOLDS = [39, 62, 89, 118, 185];
// PAGASA rainfall warning colours, mm per hour: Yellow 7.5-15, Orange 15-30, Red 30+
const RAIN_THRESHOLDS = [7.5, 15, 30];

export const windLevel = (kmh) => WIND_THRESHOLDS.filter((t) => kmh >= t).length;
export const rainLevel = (mm) => RAIN_THRESHOLDS.filter((t) => mm >= t).length;

// WMO weather codes -> short keys used for icons and translated labels.
export function weatherKind(code) {
  if (code === 0) return 'clear';
  if (code <= 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 95) return 'thunder';
  return 'cloudy';
}

let state = { weather: null, status: 'idle', updatedAt: null, quakeStatus: 'idle' };
const subs = new Set();
function set(patch) {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
}

try {
  const cached = JSON.parse(localStorage.getItem('ligtas.v1.weather') || 'null');
  if (cached) state = { ...state, weather: cached, updatedAt: cached.fetchedAt };
} catch {
  // ignore
}

export function useHazardState() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => state,
  );
}

async function fetchJson(url, ms = 9000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchWeather() {
  const { lat, lng } = CAMPUS_CENTER;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_gusts_10m' +
    '&hourly=precipitation,wind_speed_10m,wind_gusts_10m,weather_code&forecast_hours=12' +
    '&wind_speed_unit=kmh&timezone=Asia%2FManila';
  const data = await fetchJson(url);
  const c = data.current;
  const h = data.hourly;
  const nextRain = (h.precipitation || []).slice(0, 4);
  const nextWind = (h.wind_speed_10m || []).slice(0, 7);
  const nextGust = (h.wind_gusts_10m || []).slice(0, 7);
  const maxRain3h = Math.max(c.precipitation || 0, ...nextRain);
  const maxWind6h = Math.max(c.wind_speed_10m || 0, ...nextWind);
  const maxGust6h = Math.max(c.wind_gusts_10m || 0, ...nextGust);
  const thunder = [c.weather_code, ...(h.weather_code || []).slice(0, 4)].some((x) => x >= 95);
  return {
    temp: c.temperature_2m,
    feels: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    code: c.weather_code,
    wind: c.wind_speed_10m,
    gust: c.wind_gusts_10m,
    rain: c.precipitation,
    maxRain3h,
    maxWind6h,
    maxGust6h,
    thunder,
    windLevel: windLevel(maxWind6h),
    rainLevel: rainLevel(maxRain3h),
    observedAt: c.time,
    fetchedAt: Date.now(),
    forecast: (h.time || []).slice(0, 6).map((time, i) => ({
      time,
      rain: h.precipitation[i],
      code: h.weather_code[i],
    })),
  };
}

const dayKey = () => new Date().toISOString().slice(0, 10);

function pushAlert({ key, type, severity, description, code, params, source }) {
  if (db.all('alerts').some((a) => a.alert_key === key)) return;
  const alert = db.insert('alerts', {
    alert_key: key,
    alert_type: type,
    alert_severity: severity,
    alert_description: description,
    alert_timestamp: new Date().toISOString(),
    alert_source: source,
    alert_code: code,
    alert_params: params,
  });
  if (severity !== 'Low') notifyAlert(`${type}: ${severity}`, description);
  return alert;
}

function alertsFromWeather(w) {
  const day = dayKey();
  if (w.windLevel >= 1) {
    const sev = w.windLevel >= 3 ? 'High' : w.windLevel === 2 ? 'Medium' : 'Low';
    pushAlert({
      key: `wx:wind:${w.windLevel}:${day}`,
      type: 'Strong Winds',
      severity: sev,
      code: 'wind',
      params: { kmh: Math.round(w.maxWind6h), level: w.windLevel },
      description: `Winds up to ${Math.round(w.maxWind6h)} km/h expected in the next hours, equivalent to Wind Signal No. ${w.windLevel}. Check the official PAGASA bulletin.`,
      source: 'Open-Meteo',
    });
  }
  if (w.rainLevel >= 1) {
    const names = ['', 'Yellow', 'Orange', 'Red'];
    pushAlert({
      key: `wx:rain:${w.rainLevel}:${day}`,
      type: 'Heavy Rain',
      severity: w.rainLevel === 3 ? 'High' : w.rainLevel === 2 ? 'Medium' : 'Low',
      code: 'rain',
      params: { mm: Math.round(w.maxRain3h * 10) / 10, level: names[w.rainLevel] },
      description: `Rainfall of about ${Math.round(w.maxRain3h * 10) / 10} mm/hour expected, equivalent to a PAGASA ${names[w.rainLevel]} rainfall warning.`,
      source: 'Open-Meteo',
    });
  }
  if (w.thunder) {
    pushAlert({
      key: `wx:thunder:${day}`,
      type: 'Thunderstorm',
      severity: 'Medium',
      code: 'thunder',
      params: {},
      description: 'Thunderstorms are possible over the campus in the next few hours. Move indoors if you hear thunder.',
      source: 'Open-Meteo',
    });
  }
}

export async function fetchQuakes() {
  const { lat, lng } = CAMPUS_CENTER;
  const start = new Date(Date.now() - 72 * 3600 * 1000).toISOString().slice(0, 19);
  const url =
    'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&orderby=time&limit=25' +
    `&latitude=${lat}&longitude=${lng}&maxradiuskm=400&minmagnitude=4&starttime=${start}`;
  const data = await fetchJson(url);
  return (data.features || []).map((f) => ({
    id: f.id,
    mag: f.properties.mag,
    place: f.properties.place,
    time: f.properties.time,
    depth: f.geometry.coordinates[2],
  }));
}

function alertsFromQuakes(quakes) {
  const cutoff = Date.now() - 24 * 3600 * 1000;
  for (const q of quakes) {
    if (q.time < cutoff) continue;
    const sev = q.mag >= 6 ? 'High' : q.mag >= 5 ? 'Medium' : 'Low';
    const mag = Math.round(q.mag * 10) / 10;
    const depth = Math.round(q.depth);
    pushAlert({
      key: `usgs:${q.id}`,
      type: 'Earthquake',
      severity: sev,
      code: 'quake',
      params: { mag, place: q.place, depth },
      description: `Magnitude ${mag} earthquake, ${q.place}, depth ${depth} km. See PHIVOLCS for official information.`,
      source: 'USGS',
    });
  }
}

let refreshing = false;
export async function refreshHazards() {
  if (refreshing) return;
  refreshing = true;
  set({ status: state.weather ? 'refreshing' : 'loading' });
  try {
    const [wx, quakes] = await Promise.allSettled([fetchWeather(), fetchQuakes()]);
    if (wx.status === 'fulfilled') {
      try {
        localStorage.setItem('ligtas.v1.weather', JSON.stringify(wx.value));
      } catch {
        // ignore
      }
      set({ weather: wx.value, status: 'ok', updatedAt: wx.value.fetchedAt });
      alertsFromWeather(wx.value);
    } else {
      set({ status: state.weather ? 'stale' : 'error' });
    }
    if (quakes.status === 'fulfilled') {
      set({ quakeStatus: 'ok' });
      alertsFromQuakes(quakes.value);
    } else {
      set({ quakeStatus: 'error' });
    }
  } finally {
    refreshing = false;
  }
}

// Drill / manual broadcast, used by the responder console.
export function broadcastAlert({ type, severity, description, source = 'Console' }) {
  const alert = db.insert('alerts', {
    alert_key: `manual:${Date.now()}`,
    alert_type: type,
    alert_severity: severity,
    alert_description: description,
    alert_timestamp: new Date().toISOString(),
    alert_source: source,
    alert_code: 'custom',
    alert_params: {},
  });
  if (severity !== 'Low') notifyAlert(`${type}: ${severity}`, description);
  return alert;
}
