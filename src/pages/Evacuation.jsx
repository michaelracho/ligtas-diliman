import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { LocationBar } from '../components/LocationBar';
import { ICONS, MapView, Marker, Polyline, Tooltip } from '../components/MapView';
import { useT, useDocTitle } from '../i18n';
import { useTable } from '../data/db';
import { formatDistance, haversine } from '../data/geo';
import { WALK_SPEED, getRoute } from '../services/routing';
import { setManualLocation, useLocation } from '../services/location';
import { formatEta } from '../data/format';

export default function Evacuation() {
  const { t } = useT();
  useDocTitle(t('nav.evacuation'));
  const loc = useLocation({ ask: true });
  const points = useTable('evacuation_points');
  const [selectedId, setSelectedId] = useState(null);
  const [route, setRoute] = useState(null);

  const sorted = useMemo(
    () =>
      points
        .map((p) => ({ ...p, distance: haversine(loc.pos, { lat: p.point_lat, lng: p.point_long }) }))
        .sort((a, b) => a.distance - b.distance),
    [points, loc.pos],
  );
  const nearestId = sorted[0]?.point_id;
  const selected = sorted.find((p) => p.point_id === selectedId) || sorted[0];

  const lat = Math.round(loc.pos.lat * 10000);
  const lng = Math.round(loc.pos.lng * 10000);
  useEffect(() => {
    if (!selected) return undefined;
    let cancelled = false;
    setRoute(null);
    const timer = setTimeout(() => {
      getRoute(loc.pos, { lat: selected.point_lat, lng: selected.point_long }, 'foot').then((r) => {
        if (!cancelled) setRoute(r);
      });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.point_id, lat, lng]);

  if (!selected) return null;
  const meters = route ? route.distance : selected.distance * 1.3;
  const walkSeconds = meters / WALK_SPEED;

  return (
    <div className="page evac">
      <div className="evac-map">
        <LocationBar />
        <MapView
          className="map-lg"
          center={loc.pos}
          fit={[
            [loc.pos.lat, loc.pos.lng],
            [selected.point_lat, selected.point_long],
          ]}
          fitKey={`${selected.point_id}-${loc.source}`}
          onPick={setManualLocation}
          label={t('evac.mapLabel')}
        >
          {route && (
            <Polyline
              positions={route.coords}
              pathOptions={{ color: '#0A6B3C', weight: 6, opacity: 0.9, dashArray: route.source === 'estimate' ? '2 10' : undefined, lineCap: 'round' }}
            />
          )}
          {sorted.map((p) => (
            <Marker
              key={p.point_id}
              position={[p.point_lat, p.point_long]}
              icon={p.point_id === selected.point_id ? ICONS['evac-best'] : ICONS.evac}
              eventHandlers={{ click: () => setSelectedId(p.point_id) }}
            >
              <Tooltip direction="top" offset={[0, -18]}>
                {p.point_name}
              </Tooltip>
            </Marker>
          ))}
          <Marker position={[loc.pos.lat, loc.pos.lng]} icon={ICONS.me} />
        </MapView>
      </div>

      <div className="evac-side">
        <section className="sheet" aria-labelledby="near-h">
          <h2 id="near-h">{selected.point_id === nearestId ? t('evac.nearest') : t('evac.selected')}</h2>
          <p className="evac-name">{selected.point_name}</p>
          <dl className="facts">
            <div>
              <dt>{t('evac.distance')}</dt>
              <dd>{route ? formatDistance(route.distance) : t('evac.calculating')}</dd>
            </div>
            <div>
              <dt>{t('evac.walk')}</dt>
              <dd>{route ? formatEta(walkSeconds, t) : '-'}</dd>
            </div>
            <div>
              <dt>{t('evac.capacity')}</dt>
              <dd>{t('evac.people', { n: selected.point_capacity.toLocaleString('en-PH') })}</dd>
            </div>
          </dl>
          {selected.point_note && <p className="muted">{selected.point_note}</p>}
          {route?.source === 'estimate' && (
            <p className="notice notice-warn">
              <Icon name="alert" size={18} /> {t('evac.estimate')}
            </p>
          )}
          <a
            className="btn btn-green btn-block"
            href={`https://www.google.com/maps/dir/?api=1&destination=${selected.point_lat},${selected.point_long}&travelmode=walking`}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="nav" size={20} /> {t('evac.openMaps')}
          </a>
        </section>

        <section aria-labelledby="all-h" className="sheet">
          <h2 id="all-h">{t('evac.all')}</h2>
          <ul className="pointlist">
            {sorted.map((p) => (
              <li key={p.point_id}>
                <button className={p.point_id === selected.point_id ? 'on' : ''} aria-pressed={p.point_id === selected.point_id} onClick={() => setSelectedId(p.point_id)}>
                  <span>{p.point_name}</span>
                  <span className="muted">{formatDistance(p.distance)}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="muted small">{t('evac.verify')}</p>
        </section>
      </div>
    </div>
  );
}
