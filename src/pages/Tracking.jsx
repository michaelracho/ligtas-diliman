import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { ICONS, MapView, Marker, Polyline } from '../components/MapView';
import { useT, useDocTitle } from '../i18n';
import { useCurrentUser } from '../data/auth';
import { useTable } from '../data/db';
import { compassTo, formatDistance, haversine } from '../data/geo';
import { formatDateTime, formatEta, useNow } from '../data/format';
import { progressOf } from '../data/ops';

const STEPS = ['Reported', 'Dispatched', 'En Route', 'On Site'];

export default function Tracking() {
  const { t, lang } = useT();
  useDocTitle(t('nav.tracking'));
  const user = useCurrentUser();
  const [params, setParams] = useSearchParams();
  const incidents = useTable('incidents');
  const responses = useTable('responses');
  const responders = useTable('responders');
  const now = useNow(1000);

  const mine = incidents
    .filter((i) => i.user_id === user.user_id)
    .sort((a, b) => Date.parse(b.incident_timestamp) - Date.parse(a.incident_timestamp));

  if (mine.length === 0) {
    return (
      <div className="page narrow">
        <div className="sheet empty">
          <Icon name="ambulance" size={44} />
          <h1 className="page-title">{t('track.emptyTitle')}</h1>
          <p>{t('track.emptyBody')}</p>
          <Link to="/report" className="btn btn-primary btn-lg">
            {t('track.report')}
          </Link>
        </div>
      </div>
    );
  }

  const isActive = (i) => i.incident_status === 'Reported' || responses.some((r) => r.incident_id === i.incident_id && !r.response_released);
  const requested = Number(params.get('incident'));
  const inc = mine.find((i) => i.incident_id === requested) || mine.find(isActive) || mine[0];
  const resp = responses
    .filter((r) => r.incident_id === inc.incident_id)
    .sort((a, b) => b.response_id - a.response_id)[0];
  const responder = resp ? responders.find((r) => r.responder_id === resp.responder_id) : null;
  const progress = resp && !resp.response_released ? progressOf(resp, now) : null;
  const finished = resp?.response_released;

  const incidentPos = { lat: inc.incident_lat, lng: inc.incident_long };
  const unitPos = responder ? { lat: responder.responder_lat, lng: responder.responder_long } : null;
  const phase = finished ? 'On Site' : progress?.phase || 'Reported';
  const stepIdx = STEPS.indexOf(phase);
  const distanceAway = unitPos ? haversine(unitPos, incidentPos) : null;
  const dir = unitPos ? compassTo(incidentPos, unitPos) : null;

  return (
    <div className="page track">
      <div className="track-main">
        {params.get('sent') && (
          <p className="notice notice-ok" role="status">
            <Icon name="ok" size={18} /> {resp ? t('track.sentDispatched') : t('track.sentQueued')}
          </p>
        )}

        {mine.length > 1 && (
          <div className="field">
            <label htmlFor="which">{t('track.which')}</label>
            <select id="which" value={inc.incident_id} onChange={(e) => setParams({ incident: e.target.value })}>
              {mine.map((i) => (
                <option key={i.incident_id} value={i.incident_id}>
                  #{i.incident_id} {t(`incident.${i.incident_type}`)} - {formatDateTime(i.incident_timestamp, lang)}
                </option>
              ))}
            </select>
          </div>
        )}

        <MapView
          className="map-lg"
          center={incidentPos}
          fit={unitPos ? [[incidentPos.lat, incidentPos.lng], [unitPos.lat, unitPos.lng]] : [[incidentPos.lat, incidentPos.lng]]}
          fitKey={`${inc.incident_id}-${resp?.response_id}-${phase}`}
          label={t('track.mapLabel')}
        >
          {resp && <Polyline positions={resp.route_coords} pathOptions={{ color: '#7B1113', weight: 5, opacity: 0.75, dashArray: resp.route_source === 'estimate' ? '2 10' : undefined }} />}
          <Marker position={[incidentPos.lat, incidentPos.lng]} icon={ICONS.incident} />
          {unitPos && !finished && <Marker position={[unitPos.lat, unitPos.lng]} icon={ICONS.unit} />}
        </MapView>
        <p className="muted small">{t('track.simNote')}</p>
      </div>

      <div className="track-side">
        <section className="sheet" aria-labelledby="eta-h">
          <h1 id="eta-h" className="page-title">
            {t(`incident.${inc.incident_type}`)} <span className="muted">#{inc.incident_id}</span>
          </h1>
          <p className="muted">{inc.incident_description}</p>

          <ol className="stepper" aria-label={t('track.progress')}>
            {STEPS.map((s, i) => (
              <li key={s} className={i < stepIdx ? 'done' : i === stepIdx ? 'now' : ''} aria-current={i === stepIdx ? 'step' : undefined}>
                <span className="dot" aria-hidden="true">
                  {i < stepIdx || (i === stepIdx && finished) ? <Icon name="check" size={14} strokeWidth={3} /> : null}
                </span>
                {t(`step.${s}`)}
              </li>
            ))}
          </ol>

          {!resp && (
            <p className="notice" role="status">
              <Icon name="clock" size={18} /> {t('track.queued')}
            </p>
          )}

          {resp && !finished && (
            <>
              <div className="eta">
                <p className="eta-label">{t('track.eta')}</p>
                <p className="eta-value" aria-live="off">
                  {phase === 'On Site' ? t('track.arrived') : formatEta(progress.etaSeconds, t)}
                </p>
              </div>
              <dl className="facts">
                <div>
                  <dt>{t('track.unit')}</dt>
                  <dd>
                    {responder.responder_agency}
                    <span className="muted"> {responder.responder_unit}</span>
                  </dd>
                </div>
                <div>
                  <dt>{t('track.location')}</dt>
                  <dd>
                    {phase === 'On Site' ? t('track.atYou') : t('track.away', { d: formatDistance(distanceAway), dir: t(`compass.${dir}`) })}
                    <span className="muted small block">
                      {responder.responder_lat.toFixed(5)}, {responder.responder_long.toFixed(5)}
                    </span>
                  </dd>
                </div>
              </dl>
            </>
          )}

          {finished && (
            <p className="notice notice-ok" role="status">
              <Icon name="ok" size={18} /> {t('track.finished')}
            </p>
          )}

          <a href="tel:911" className="btn btn-ghost btn-block">
            <Icon name="call" size={20} /> {t('track.call911')}
          </a>
        </section>
      </div>
    </div>
  );
}
