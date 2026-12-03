import { useState } from 'react';
import { Icon } from './Icon';
import { useT } from '../i18n';
import { useTable } from '../data/db';
import { alertBody, alertTitle, timeAgo, useNow } from '../data/format';
import { refreshHazards, useHazardState } from '../services/hazards';
import { enableNotifications, notificationsEnabled, notificationsSupported } from '../services/notify';

const SEV_ICON = { Low: 'info', Medium: 'warning', High: 'siren' };

export function AlertFeed({ limit = 8 }) {
  const { t } = useT();
  const alerts = useTable('alerts');
  const { status, quakeStatus } = useHazardState();
  const now = useNow(30000);
  const [notifState, setNotifState] = useState(notificationsEnabled() ? 'on' : 'off');

  const sorted = [...alerts].sort((a, b) => Date.parse(b.alert_timestamp) - Date.parse(a.alert_timestamp)).slice(0, limit);

  async function turnOn() {
    const result = await enableNotifications();
    setNotifState(result === 'granted' ? 'on' : result === 'unsupported' ? 'unsupported' : 'denied');
  }

  return (
    <section className="feed" aria-labelledby="feed-h" aria-live="polite">
      <div className="feed-head">
        <h2 id="feed-h">{t('feed.title')}</h2>
        <button className="icon-btn" onClick={refreshHazards} aria-label={t('action.refresh')} title={t('action.refresh')}>
          <Icon name="refresh" size={18} className={status === 'loading' || status === 'refreshing' ? 'spin' : ''} />
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="feed-empty">
          <Icon name="shieldCheck" size={28} />
          <p>{t('feed.empty')}</p>
          <p className="muted">{t('feed.emptyHint')}</p>
        </div>
      ) : (
        <ul className="alerts">
          {sorted.map((a) => (
            <li key={a.alert_id} className={`alert sev-${a.alert_severity.toLowerCase()}`}>
              <span className="alert-icon">
                <Icon name={SEV_ICON[a.alert_severity]} size={22} />
              </span>
              <div>
                <p className="alert-title">
                  <span className="sev-tag">{t(`sev.${a.alert_severity}`)}</span> {alertTitle(a, t)}
                </p>
                <p className="alert-body">{alertBody(a, t)}</p>
                <p className="alert-meta">
                  {timeAgo(a.alert_timestamp, t, now)} · {a.alert_source === 'Drill' ? t('feed.drill') : a.alert_source}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {quakeStatus === 'error' && <p className="feed-note">{t('feed.quakeError')}</p>}

      {notificationsSupported() && notifState !== 'on' && (
        <button className="btn btn-ghost btn-block" onClick={turnOn} disabled={notifState === 'denied' || notifState === 'unsupported'}>
          <Icon name="bell" size={18} /> {notifState === 'denied' ? t('feed.notifDenied') : t('feed.notifOn')}
        </button>
      )}
      {notifState === 'on' && (
        <p className="feed-note">
          <Icon name="bellRing" size={16} /> {t('feed.notifActive')}
        </p>
      )}
    </section>
  );
}
