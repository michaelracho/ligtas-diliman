import { useState } from 'react';
import { Icon } from '../components/Icon';
import { ICONS, MapView, Marker, Tooltip } from '../components/MapView';
import { useT, useDocTitle } from '../i18n';
import { resetAll, getMeta, setMeta, useMeta, useTable } from '../data/db';
import { ensureSeed } from '../data/seed';
import { CAMPUS_CENTER, formatDistance, haversine } from '../data/geo';
import { alertBody, alertTitle, formatDateTime, formatEta, timeAgo, useNow } from '../data/format';
import { dispatchIncident, progressOf, releaseResponse, setIncidentStatus } from '../data/ops';
import { broadcastAlert } from '../services/hazards';

const ALERT_TYPES = ['Typhoon', 'Earthquake', 'Flood', 'Fire', 'Other'];
const SEVERITIES = ['Low', 'Medium', 'High'];

function IncidentRow({ inc, users, responses, responders, now }) {
  const { t, lang } = useT();
  const [pick, setPick] = useState('');
  const [note, setNote] = useState('');
  const reporter = users.find((u) => u.user_id === inc.user_id);
  const rs = responses.filter((r) => r.incident_id === inc.incident_id);
  const active = rs.find((r) => !r.response_released);
  const responder = active ? responders.find((r) => r.responder_id === active.responder_id) : null;
  const progress = active ? progressOf(active, now) : null;
  const free = responders.filter((r) => r.responder_status === 'Available');

  async function dispatch(id) {
    setNote('');
    const res = await dispatchIncident(inc.incident_id, id);
    if (!res) setNote(t('console.noUnit'));
  }

  return (
    <li className="inc">
      <div className="inc-head">
        <p>
          <strong>
            #{inc.incident_id} {t(`incident.${inc.incident_type}`)}
          </strong>
          <span className={`status status-${inc.incident_status.toLowerCase()}`}>{t(`status.${inc.incident_status}`)}</span>
        </p>
        <p className="muted small">{timeAgo(inc.incident_timestamp, t, now)}</p>
      </div>
      <p>{inc.incident_description}</p>
      {inc.incident_media && <img className="inc-photo" src={inc.incident_media} alt={t('report.mediaAlt')} />}
      <p className="small muted">
        {reporter ? `${reporter.user_fullname} (${t(`type.${reporter.user_type}`)}), ${reporter.user_contactnumber}` : t('console.unknownReporter')} · {inc.incident_lat.toFixed(5)}, {inc.incident_long.toFixed(5)} · {formatDateTime(inc.incident_timestamp, lang)}
      </p>
      {active && responder && (
        <p className="small">
          <Icon name="truck" size={16} /> {responder.responder_agency} {responder.responder_unit}: {t(`step.${progress.phase}`)}
          {progress.phase !== 'On Site' && `, ${t('track.eta')} ${formatEta(progress.etaSeconds, t)}`}
        </p>
      )}
      <div className="row">
        {!active && (
          <>
            <button className="btn btn-primary btn-small" onClick={() => dispatch(null)}>
              {t('console.dispatchNearest')}
            </button>
            <select aria-label={t('console.pickUnit')} value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">{t('console.pickUnit')}</option>
              {free.map((r) => (
                <option key={r.responder_id} value={r.responder_id}>
                  {r.responder_agency} {r.responder_unit} ({formatDistance(haversine({ lat: r.responder_lat, lng: r.responder_long }, { lat: inc.incident_lat, lng: inc.incident_long }))})
                </option>
              ))}
            </select>
            <button className="btn btn-ghost btn-small" disabled={!pick} onClick={() => dispatch(Number(pick))}>
              {t('console.dispatch')}
            </button>
          </>
        )}
        {active && (
          <button className="btn btn-ghost btn-small" onClick={() => releaseResponse(active.response_id)}>
            {t('console.release')}
          </button>
        )}
        {inc.incident_status !== 'Responded' && (
          <button className="btn btn-ghost btn-small" onClick={() => setIncidentStatus(inc.incident_id, 'Responded')}>
            {t('console.markResolved')}
          </button>
        )}
      </div>
      {note && <p className="notice notice-warn small">{note}</p>}
    </li>
  );
}

export default function Console() {
  const { t } = useT();
  useDocTitle(t('nav.console'));
  const incidents = useTable('incidents');
  const responses = useTable('responses');
  const responders = useTable('responders');
  const users = useTable('users');
  const alerts = useTable('alerts');
  const speed = useMeta('simSpeed', 1);
  const now = useNow(1000);
  const [form, setForm] = useState({ type: 'Typhoon', severity: 'High', description: '' });
  const [confirmReset, setConfirmReset] = useState(false);
  const [sent, setSent] = useState(false);

  const sortedInc = [...incidents].sort((a, b) => Date.parse(b.incident_timestamp) - Date.parse(a.incident_timestamp));
  const open = incidents.filter((i) => i.incident_status !== 'Responded').length;
  const free = responders.filter((r) => r.responder_status === 'Available').length;

  function send(e) {
    e.preventDefault();
    if (form.description.trim().length < 5) return;
    broadcastAlert({ type: form.type, severity: form.severity, description: form.description.trim() });
    setForm({ ...form, description: '' });
    setSent(true);
  }

  function drill(kind) {
    if (kind === 'typhoon') {
      broadcastAlert({
        type: 'Typhoon',
        severity: 'High',
        description: 'Drill: Typhoon Wind Signal No. 3 raised over Metro Manila. Stay indoors and prepare to evacuate if told to.',
        source: 'Drill',
      });
    } else {
      broadcastAlert({
        type: 'Earthquake',
        severity: 'Medium',
        description: 'Drill: Magnitude 5.5 earthquake felt in Quezon City. Drop, cover and hold on, then move to an open area.',
        source: 'Drill',
      });
    }
  }

  return (
    <div className="page console">
      <p className="notice notice-warn">
        <Icon name="info" size={18} /> {t('console.demo')}
      </p>

      <ul className="stats">
        <li>
          <strong>{open}</strong> {t('console.open')}
        </li>
        <li>
          <strong>
            {free}/{responders.length}
          </strong>{' '}
          {t('console.units')}
        </li>
        <li>
          <strong>{alerts.length}</strong> {t('console.alerts')}
        </li>
      </ul>

      <div className="console-grid">
        <section className="sheet" aria-labelledby="map-h">
          <h2 id="map-h">{t('console.map')}</h2>
          <MapView className="map-lg" center={CAMPUS_CENTER} fit={[[CAMPUS_CENTER.lat, CAMPUS_CENTER.lng]]} fitKey="console" label={t('console.map')}>
            {incidents
              .filter((i) => i.incident_status !== 'Responded')
              .map((i) => (
                <Marker key={`i${i.incident_id}`} position={[i.incident_lat, i.incident_long]} icon={ICONS.incident}>
                  <Tooltip direction="top" offset={[0, -16]}>
                    #{i.incident_id} {t(`incident.${i.incident_type}`)}
                  </Tooltip>
                </Marker>
              ))}
            {responders.map((r) => (
              <Marker key={`r${r.responder_id}`} position={[r.responder_lat, r.responder_long]} icon={ICONS.unit}>
                <Tooltip direction="top" offset={[0, -18]}>
                  {r.responder_agency} {r.responder_unit}: {t(`unit.${r.responder_status}`)}
                </Tooltip>
              </Marker>
            ))}
          </MapView>
        </section>

        <section className="sheet" aria-labelledby="q-h">
          <h2 id="q-h">{t('console.queue')}</h2>
          {sortedInc.length === 0 ? (
            <p className="muted">{t('console.noIncidents')}</p>
          ) : (
            <ul className="incs">
              {sortedInc.map((i) => (
                <IncidentRow key={i.incident_id} inc={i} users={users} responses={responses} responders={responders} now={now} />
              ))}
            </ul>
          )}
        </section>

        <section className="sheet" aria-labelledby="u-h">
          <h2 id="u-h">{t('console.fleet')}</h2>
          <ul className="fleet">
            {responders.map((r) => (
              <li key={r.responder_id}>
                <span>
                  <strong>{r.responder_agency}</strong> <span className="muted">{r.responder_unit}</span>
                </span>
                <span className={`unit unit-${r.responder_status.toLowerCase()}`}>{t(`unit.${r.responder_status}`)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="sheet" aria-labelledby="b-h">
          <h2 id="b-h">{t('console.broadcast')}</h2>
          <form onSubmit={send}>
            <div className="field">
              <label htmlFor="a-type">{t('console.alertType')}</label>
              <select id="a-type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {ALERT_TYPES.map((x) => (
                  <option key={x} value={x}>
                    {t(`atype.${x}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="a-sev">{t('console.severity')}</label>
              <select id="a-sev" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                {SEVERITIES.map((x) => (
                  <option key={x} value={x}>
                    {t(`sev.${x}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="a-desc">{t('console.message')}</label>
              <textarea id="a-desc" rows={3} value={form.description} onChange={(e) => { setSent(false); setForm({ ...form, description: e.target.value }); }} />
            </div>
            {sent && (
              <p className="notice notice-ok" role="status">
                <Icon name="ok" size={18} /> {t('console.sent')}
              </p>
            )}
            <button className="btn btn-primary btn-block">
              <Icon name="megaphone" size={18} /> {t('console.send')}
            </button>
          </form>
          <p className="muted small">{t('console.drills')}</p>
          <div className="row">
            <button className="btn btn-ghost btn-small" onClick={() => drill('typhoon')}>
              {t('console.drillTyphoon')}
            </button>
            <button className="btn btn-ghost btn-small" onClick={() => drill('quake')}>
              {t('console.drillQuake')}
            </button>
          </div>
        </section>

        <section className="sheet" aria-labelledby="s-h">
          <h2 id="s-h">{t('console.settings')}</h2>
          <div className="field">
            <label htmlFor="speed">{t('console.speed')}</label>
            <select id="speed" value={speed} onChange={(e) => setMeta('simSpeed', Number(e.target.value))}>
              {[1, 5, 10].map((s) => (
                <option key={s} value={s}>
                  {s}x
                </option>
              ))}
            </select>
            <p className="field-hint">{t('console.speedHint')}</p>
          </div>
          {!confirmReset ? (
            <button className="btn btn-ghost btn-block danger-text" onClick={() => setConfirmReset(true)}>
              <Icon name="trash" size={18} /> {t('console.reset')}
            </button>
          ) : (
            <div className="notice notice-error" role="alertdialog">
              <p>{t('console.resetBody')}</p>
              <div className="row">
                <button
                  className="btn btn-danger btn-small"
                  onClick={() => {
                    const lang = localStorage.getItem('ligtas.v1.lang');
                    resetAll();
                    if (lang) localStorage.setItem('ligtas.v1.lang', lang);
                    ensureSeed();
                    setConfirmReset(false);
                    window.location.hash = '#/';
                  }}
                >
                  {t('console.resetYes')}
                </button>
                <button className="btn btn-light btn-small" onClick={() => setConfirmReset(false)}>
                  {t('action.cancel')}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
