import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import { CAMPUS_CENTER } from '../data/geo';

const svg = {
  me: '<span class="dot-me"></span>',
  evac: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
  incident: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v6"/><path d="M12 17h.01"/></svg>',
  unit: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#7B1113" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10H6"/><path d="M8 8v4"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>',
};

const make = (kind, size = 36) =>
  L.divIcon({ className: `pin pin-${kind}`, html: svg[kind.split('-')[0]] || '', iconSize: [size, size], iconAnchor: [size / 2, size / 2] });

export const ICONS = {
  me: make('me', 26),
  evac: make('evac'),
  'evac-best': make('evac-best', 44),
  incident: make('incident'),
  unit: make('unit', 40),
};
// 'evac-best' reuses the evac glyph
ICONS['evac-best'] = L.divIcon({ className: 'pin pin-evac pin-best', html: svg.evac, iconSize: [44, 44], iconAnchor: [22, 22] });

function Fit({ points, fitKey }) {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => {
      map.invalidateSize();
      if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 17 });
      else if (points.length === 1) map.setView(points[0], 16);
    }, 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);
  return null;
}

function Picker({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export function MapView({ center = CAMPUS_CENTER, zoom = 16, fit = [], fitKey = 'x', onPick, className = '', label, children }) {
  return (
    <div className={`map ${className}`} role="region" aria-label={label}>
      <MapContainer center={[center.lat, center.lng]} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <Fit points={fit} fitKey={fitKey} />
        {onPick && <Picker onPick={onPick} />}
        {children}
      </MapContainer>
    </div>
  );
}

export { Marker, Polyline, Tooltip };
