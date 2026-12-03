import { Icon } from './Icon';
import { useT } from '../i18n';
import { refreshHazards, useHazardState, weatherKind } from '../services/hazards';
import { formatDateLong, formatTime, timeAgo, useNow } from '../data/format';

export function SignalScale({ level }) {
  const { t } = useT();
  return (
    <ol className="signal" aria-label={t('signal.label')}>
      {[1, 2, 3, 4, 5].map((n) => (
        <li key={n} className={`sig sig-${n}${level >= n ? ' on' : ''}${level === n ? ' current' : ''}`} style={{ '--i': n }}>
          <span className="sr-only">{t('signal.no')} </span>
          {n}
        </li>
      ))}
    </ol>
  );
}

export function StatusBoard() {
  const { t, lang } = useT();
  const { weather: w, status, updatedAt } = useHazardState();
  const now = useNow(30000);
  const kind = w ? weatherKind(w.code) : 'cloud';
  const loading = status === 'loading' && !w;

  return (
    <section className="board" aria-labelledby="board-h">
      <div className="board-head">
        <h2 id="board-h">{t('board.title')}</h2>
        <p className="board-time">
          {formatDateLong(now, lang)}, {formatTime(now, lang)}
        </p>
      </div>

      {loading && <p className="board-empty">{t('board.loading')}</p>}

      {!w && !loading && (
        <div className="board-empty">
          <p>{t('board.unavailable')}</p>
          <button className="btn btn-ghost" onClick={refreshHazards}>
            <Icon name="refresh" size={18} /> {t('action.retry')}
          </button>
        </div>
      )}

      {w && (
        <>
          <div className="board-now">
            <div className="board-icon">
              <Icon name={kind} size={64} strokeWidth={1.7} />
            </div>
            <div>
              <p className="board-temp">{Math.round(w.temp)}°C</p>
              <p className="board-cond">{t(`wx.${kind}`)}</p>
              <p className="board-meta">
                {t('board.feels', { n: Math.round(w.feels) })} · {t('board.humidity', { n: Math.round(w.humidity) })} · {t('board.wind', { n: Math.round(w.wind) })}
              </p>
            </div>
          </div>

          <div className="board-advisory">
            <div className="advisory-row">
              <p className="advisory-name">{t('board.windAdvisory')}</p>
              <SignalScale level={w.windLevel} />
              <p className={`advisory-text level-${w.windLevel}`}>{t(`signal.${w.windLevel}`)}</p>
            </div>
            <div className="advisory-row">
              <p className="advisory-name">{t('board.rainAdvisory')}</p>
              <p className={`rain-chip rain-${w.rainLevel}`}>
                <Icon name={w.rainLevel ? 'rain' : 'ok'} size={18} /> {t(`rain.${w.rainLevel}`)}
              </p>
            </div>
          </div>

          <p className="board-foot">
            {t('board.derived')}{' '}
            <a href="https://bagong.pagasa.dost.gov.ph/" target="_blank" rel="noreferrer">
              {t('board.pagasa')}
            </a>
            . {updatedAt ? t('board.updated', { when: timeAgo(updatedAt, t, now) }) : ''}
            {status === 'stale' ? ` ${t('board.stale')}` : ''}
          </p>
        </>
      )}
    </section>
  );
}
