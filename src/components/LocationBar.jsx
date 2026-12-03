import { Icon } from './Icon';
import { useT } from '../i18n';
import { CAMPUS_RADIUS_M, CAMPUS_CENTER, haversine } from '../data/geo';
import { resumeGps, useLocation } from '../services/location';

// Shows where the app thinks the user is and how that was decided.
export function LocationBar({ showHint = true }) {
  const { t } = useT();
  const loc = useLocation({ ask: true });
  const outside = haversine(loc.pos, CAMPUS_CENTER) > CAMPUS_RADIUS_M;

  let message;
  if (loc.source === 'gps') message = t('loc.gps', { n: Math.round(loc.accuracy || 0) });
  else if (loc.source === 'manual') message = t('loc.manual');
  else if (loc.status === 'asking') message = t('loc.asking');
  else if (loc.status === 'denied') message = t('loc.denied');
  else if (loc.status === 'unsupported') message = t('loc.unsupported');
  else message = t('loc.default');

  return (
    <div className="locbar">
      <p className="locbar-msg">
        <Icon name={loc.source === 'gps' ? 'gps' : 'pin'} size={18} /> {message}
      </p>
      {loc.source !== 'gps' && loc.status !== 'unsupported' && (
        <button className="btn btn-small btn-ghost" onClick={resumeGps}>
          <Icon name="locate" size={16} /> {t('loc.use')}
        </button>
      )}
      {showHint && <p className="muted small">{t('loc.tapHint')}</p>}
      {outside && (
        <p className="notice notice-warn" role="status">
          <Icon name="alert" size={18} /> {t('loc.outside')}
        </p>
      )}
    </div>
  );
}
