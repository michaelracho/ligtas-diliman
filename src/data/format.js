import { useEffect, useState } from 'react';

// Re-renders the caller every `ms` milliseconds and returns the current time.
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export function timeAgo(iso, t, now = Date.now()) {
  const diff = Math.max(0, (now - (typeof iso === 'number' ? iso : Date.parse(iso))) / 1000);
  if (diff < 60) return t('time.justNow');
  if (diff < 3600) return t('time.minAgo', { n: Math.floor(diff / 60) });
  if (diff < 86400) return t('time.hrAgo', { n: Math.floor(diff / 3600) });
  return t('time.dayAgo', { n: Math.floor(diff / 86400) });
}

const manila = (lang, opts) => new Intl.DateTimeFormat(lang === 'fil' ? 'fil-PH' : 'en-PH', { timeZone: 'Asia/Manila', ...opts });

export const formatDateLong = (ms, lang) => manila(lang, { weekday: 'short', month: 'short', day: 'numeric' }).format(ms);
export const formatTime = (ms, lang) => manila(lang, { hour: 'numeric', minute: '2-digit' }).format(ms);
export const formatDateTime = (iso, lang) =>
  manila(lang, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(Date.parse(iso));

// Localised text for an alert row. Alerts raised from live data keep structured params so they
// can be shown in either language; manual broadcasts show their stored text.
export function alertTitle(a, t) {
  const key = { wind: 'alert.type.wind', rain: 'alert.type.rain', thunder: 'alert.type.thunder', quake: 'alert.type.quake' }[a.alert_code];
  return key ? t(key) : a.alert_type;
}

export function alertBody(a, t) {
  if (a.alert_code === 'wind') return t('alert.wind', a.alert_params);
  if (a.alert_code === 'rain') return t('alert.rain', { ...a.alert_params, level: t(`rain.color.${a.alert_params.level}`) });
  if (a.alert_code === 'thunder') return t('alert.thunder');
  if (a.alert_code === 'quake') return t('alert.quake', a.alert_params);
  return a.alert_description;
}

export function formatEta(seconds, t) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return t('eta.seconds', { n: s });
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return rest === 0 ? t('eta.minutes', { n: m }) : t('eta.minSec', { m, s: rest });
}
