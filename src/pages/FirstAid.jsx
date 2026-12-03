import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useT, useDocTitle } from '../i18n';
import { FIRST_AID, PREPAREDNESS } from '../data/firstAid';

function useOnline() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

export default function FirstAid() {
  const { t, pick, lang } = useT();
  const [params, setParams] = useSearchParams();
  const online = useOnline();
  const topicId = params.get('topic');
  const all = [...FIRST_AID, ...PREPAREDNESS];
  const topic = all.find((x) => x.id === topicId && (FIRST_AID.includes(x) || PREPAREDNESS.includes(x)));
  useDocTitle(topic ? pick(topic.title) : t('nav.firstAid'));

  if (topic) {
    const isAid = FIRST_AID.includes(topic);
    return (
      <div className="page narrow">
        <article className="sheet guide">
          <button className="btn btn-ghost btn-small" onClick={() => setParams({})}>
            <Icon name="back" size={16} /> {t('aid.all')}
          </button>
          <h1 className="page-title">
            <Icon name={topic.icon} size={30} /> {pick(topic.title)}
          </h1>
          {isAid && <p className="muted">{pick(topic.summary)}</p>}
          {isAid && (
            <a href="tel:911" className="btn btn-danger btn-block">
              <Icon name="call" size={20} /> {t('aid.call911')}
            </a>
          )}
          <ol className="guide-steps" lang={lang === 'fil' ? 'fil' : 'en'}>
            {topic.steps[lang].map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          {topic.warn && (
            <p className="notice notice-warn">
              <Icon name="alert" size={20} /> <span>{pick(topic.warn)}</span>
            </p>
          )}
          <p className="muted small">{t('aid.disclaimer')}</p>
        </article>
      </div>
    );
  }

  return (
    <div className="page narrow">
      <section className="sheet" aria-labelledby="aid-h">
        <h1 id="aid-h" className="page-title">
          {t('aid.title')}
        </h1>
        <p className="offline-tag">
          <Icon name={online ? 'online' : 'offline'} size={16} /> {online ? t('aid.offlineReady') : t('aid.offlineNow')}
        </p>
        <ul className="contacts">
          {FIRST_AID.map((x) => (
            <li key={x.id}>
              <button className="contact tone-green" onClick={() => setParams({ topic: x.id })}>
                <Icon name={x.icon} size={26} />
                <span>{pick(x.title)}</span>
                <Icon name="chevron" size={20} className="chev" />
              </button>
            </li>
          ))}
        </ul>
        <h2>{t('aid.guides')}</h2>
        <ul className="contacts">
          {PREPAREDNESS.map((x) => (
            <li key={x.id}>
              <button className="contact tone-blue" onClick={() => setParams({ topic: x.id })}>
                <Icon name={x.icon} size={26} />
                <span>{pick(x.title)}</span>
                <Icon name="chevron" size={20} className="chev" />
              </button>
            </li>
          ))}
        </ul>
        <p className="muted small">{t('aid.disclaimer')}</p>
      </section>
    </div>
  );
}
