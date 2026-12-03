import { Icon } from '../components/Icon';
import { useT, useDocTitle } from '../i18n';

const SOURCES = [
  { label: 'Open-Meteo (weather forecast)', url: 'https://open-meteo.com/' },
  { label: 'USGS Earthquake Hazards Program', url: 'https://earthquake.usgs.gov/' },
  { label: 'PAGASA Tropical Cyclone Wind Signal', url: 'https://pagasa.dost.gov.ph/learning-tools/tropical-cyclone-wind-signal' },
  { label: 'PHIVOLCS earthquake information', url: 'https://earthquake.phivolcs.dost.gov.ph/' },
  { label: 'OpenStreetMap and OSM routing servers', url: 'https://www.openstreetmap.org/' },
  { label: 'Data Privacy Act of 2012 (RA 10173)', url: 'https://www.officialgazette.gov.ph/2012/08/15/republic-act-no-10173/' },
];

export default function About() {
  const { t } = useT();
  useDocTitle(t('nav.about'));
  const tables = ['User', 'Alert', 'Incident', 'Evacuation_Point', 'Responder', 'Response'];
  return (
    <div className="page narrow prose">
      <h1 className="page-title">{t('about.title')}</h1>
      <p className="lead-dark">{t('about.intro')}</p>

      <h2>{t('about.scopeTitle')}</h2>
      <p>{t('about.scopeBody')}</p>
      <p>{t('about.limits')}</p>

      <h2>{t('about.demoTitle')}</h2>
      <p>{t('about.demoBody')}</p>
      <ul>
        <li>{t('about.demo1')}</li>
        <li>{t('about.demo2')}</li>
        <li>{t('about.demo3')}</li>
      </ul>

      <h2>{t('about.privacyTitle')}</h2>
      <p>{t('about.privacyBody')}</p>

      <h2>{t('about.dataTitle')}</h2>
      <p>{t('about.dataBody')}</p>
      <p>
        <strong>{t('about.tables')}</strong> {tables.join(', ')}.
      </p>

      <h2>{t('about.sourcesTitle')}</h2>
      <ul className="sources">
        {SOURCES.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.label} <Icon name="external" size={13} />
            </a>
          </li>
        ))}
      </ul>

      <h2>{t('about.creditTitle')}</h2>
      <p>{t('about.creditBody')}</p>
      <p className="notice notice-warn">
        <Icon name="shieldAlert" size={20} /> {t('landing.noteBody')}
      </p>
    </div>
  );
}
