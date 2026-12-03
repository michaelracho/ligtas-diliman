import { useState } from 'react';
import { Icon } from '../components/Icon';
import { useT, useDocTitle } from '../i18n';
import { CONTACTS, CONTACT_SOURCES } from '../data/contacts';

const ORDER = ['fire', 'medical', 'police', 'bomb', 'redcross', 'national', 'psych'];

export default function QuickDial() {
  const { t, pick } = useT();
  useDocTitle(t('nav.quickDial'));
  const [open, setOpen] = useState(null);
  const list = [...CONTACTS].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

  return (
    <div className="page narrow">
      <a href="tel:911" className="call911">
        <Icon name="siren" size={34} />
        <span>
          <strong>{t('dial.911')}</strong>
          <span>{t('dial.911d')}</span>
        </span>
      </a>

      <section className="sheet" aria-labelledby="dial-h">
        <h1 id="dial-h" className="page-title">
          {t('dial.title')}
        </h1>
        <p className="muted">{t('dial.intro')}</p>
        <ul className="contacts">
          {list.map((c) => {
            const isOpen = open === c.id;
            return (
              <li key={c.id}>
                <button className={`contact tone-${c.tone}${isOpen ? ' open' : ''}`} aria-expanded={isOpen} aria-controls={`panel-${c.id}`} onClick={() => setOpen(isOpen ? null : c.id)}>
                  <Icon name={c.icon} size={26} />
                  <span>{pick(c.name)}</span>
                  <Icon name="chevron" size={20} className="chev" />
                </button>
                {isOpen && (
                  <div className="contact-panel" id={`panel-${c.id}`}>
                    <p className="muted">{pick(c.unit)}</p>
                    <ul>
                      {c.numbers.map((n) => (
                        <li key={n.dial + n.display}>
                          <span>
                            {pick(n.label)}
                            <strong>{n.display}</strong>
                          </span>
                          <a className="btn btn-primary" href={`tel:${n.dial}`} aria-label={`${t('dial.call')} ${pick(c.name)}: ${n.display}`}>
                            <Icon name="call" size={18} /> {t('dial.call')}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="muted small">{t('dial.verify')}</p>
        <ul className="sources small">
          {CONTACT_SOURCES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.label} <Icon name="external" size={13} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
