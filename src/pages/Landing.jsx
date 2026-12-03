import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { StatusBoard } from '../components/StatusBoard';
import { useT, useDocTitle } from '../i18n';

const FEATURES = [
  { icon: 'wind', key: 'alerts' },
  { icon: 'house', key: 'evac' },
  { icon: 'warning', key: 'report' },
  { icon: 'ambulance', key: 'track' },
  { icon: 'phone', key: 'dial' },
  { icon: 'cross', key: 'aid' },
];

export default function Landing() {
  const { t } = useT();
  useDocTitle('');
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <h1>Ligtas Diliman</h1>
            <p className="lead">{t('landing.lead')}</p>
            <div className="hero-cta">
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                {t('landing.open')}
              </Link>
              <Link to="/signup" className="btn btn-light btn-lg">
                {t('auth.signup')}
              </Link>
            </div>
            <p className="hero-quick">
              <Link to="/first-aid">
                <Icon name="cross" size={18} /> {t('landing.quickAid')}
              </Link>
              <Link to="/quick-dial">
                <Icon name="phone" size={18} /> {t('landing.quickDial')}
              </Link>
              <Link to="/evacuation">
                <Icon name="house" size={18} /> {t('landing.quickEvac')}
              </Link>
            </p>
          </div>
          <StatusBoard />
        </div>
      </section>

      <div className="page">
        <section aria-labelledby="feat-h" className="landing-block">
          <h2 id="feat-h">{t('landing.featuresTitle')}</h2>
          <ul className="featurelist">
            {FEATURES.map((f) => (
              <li key={f.key}>
                <span className="feat-icon">
                  <Icon name={f.icon} size={26} />
                </span>
                <div>
                  <h3>{t(`landing.f.${f.key}.t`)}</h3>
                  <p>{t(`landing.f.${f.key}.d`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-h" className="landing-block">
          <h2 id="how-h">{t('landing.howTitle')}</h2>
          <ol className="steps">
            {[1, 2, 3].map((n) => (
              <li key={n}>
                <span className="step-n">{n}</span>
                <div>
                  <h3>{t(`landing.s${n}.t`)}</h3>
                  <p>{t(`landing.s${n}.d`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="landing-block callout">
          <Icon name="shieldAlert" size={28} />
          <div>
            <h2>{t('landing.noteTitle')}</h2>
            <p>{t('landing.noteBody')}</p>
            <p>
              <Link to="/about">{t('landing.aboutLink')}</Link>
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
