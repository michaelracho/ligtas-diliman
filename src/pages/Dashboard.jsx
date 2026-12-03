import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertFeed } from '../components/AlertFeed';
import { Icon } from '../components/Icon';
import { StatusBoard } from '../components/StatusBoard';
import { useT, useDocTitle } from '../i18n';
import { useCurrentUser } from '../data/auth';
import { createIncident } from '../data/ops';
import { requestLocation, useLocation } from '../services/location';

const TILES = [
  { to: '/report', icon: 'warning', key: 'report', tone: 'maroon' },
  { to: '/quick-dial', icon: 'phone', key: 'quickDial', tone: 'maroon' },
  { to: '/evacuation', icon: 'house', key: 'evacuation', tone: 'green' },
  { to: '/tracking', icon: 'ambulance', key: 'tracking', tone: 'maroon' },
  { to: '/first-aid', icon: 'cross', key: 'firstAid', tone: 'green' },
];

function SosPanel({ user }) {
  const { t } = useT();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  function send() {
    try {
      const inc = createIncident({
        user_id: user.user_id,
        type: 'SOS',
        description: t('sos.description'),
        lat: loc.pos.lat,
        lng: loc.pos.lng,
      });
      nav(`/tracking?incident=${inc.incident_id}&sent=1`);
    } catch {
      setError(t('err.storage'));
    }
  }

  if (!user) {
    return (
      <section className="sos sos-guest" aria-labelledby="sos-h">
        <div>
          <h2 id="sos-h">{t('sos.title')}</h2>
          <p>{t('sos.guest')}</p>
        </div>
        <div className="sos-actions">
          <a href="tel:911" className="btn btn-danger btn-lg">
            <Icon name="call" size={22} /> {t('sos.call911')}
          </a>
          <Link to="/login" state={{ from: '/dashboard', reason: 'sos' }} className="btn btn-light">
            {t('auth.login')}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="sos" aria-labelledby="sos-h">
      <div>
        <h2 id="sos-h">{t('sos.title')}</h2>
        <p>{t('sos.body')}</p>
      </div>
      {!open ? (
        <button
          className="sos-btn"
          onClick={() => {
            requestLocation();
            setOpen(true);
          }}
        >
          <Icon name="siren" size={28} />
          <span>SOS</span>
        </button>
      ) : (
        <div className="sos-confirm" role="alertdialog" aria-labelledby="sos-confirm-h">
          <p id="sos-confirm-h">
            <strong>{t('sos.confirm')}</strong> {t('sos.confirmBody')}
          </p>
          {error && <p className="notice notice-error">{error}</p>}
          <div className="sos-actions">
            <button className="btn btn-danger btn-lg" onClick={send} autoFocus>
              <Icon name="send" size={20} /> {t('sos.send')}
            </button>
            <button className="btn btn-light" onClick={() => setOpen(false)}>
              {t('action.cancel')}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default function Dashboard() {
  const { t } = useT();
  useDocTitle(t('nav.dashboard'));
  const user = useCurrentUser();

  return (
    <div className="page dash">
      <p className="greeting">{user ? t('dash.hello', { name: user.user_fullname.split(' ')[0] }) : t('dash.guest')}</p>
      <div className="dash-top">
        <StatusBoard />
        <AlertFeed limit={6} />
      </div>
      <SosPanel user={user} />
      <section aria-labelledby="tiles-h">
        <h2 id="tiles-h" className="sr-only">
          {t('dash.features')}
        </h2>
        <ul className="tiles">
          {TILES.map((tile) => (
            <li key={tile.key}>
              <Link to={tile.to} className={`tile tile-${tile.tone}`}>
                <Icon name={tile.icon} size={40} strokeWidth={2} />
                <span className="tile-name">{t(`tile.${tile.key}`)}</span>
                <span className="tile-desc">{t(`tile.${tile.key}.d`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
