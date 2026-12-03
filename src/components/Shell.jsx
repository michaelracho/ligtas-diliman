import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from './Icon';
import { useT } from '../i18n';
import { useCurrentUser } from '../data/auth';
import { useTable } from '../data/db';
import { tick } from '../data/ops';
import { refreshHazards } from '../services/hazards';
import { alertBody, alertTitle } from '../data/format';

const TITLES = {
  '/dashboard': 'nav.dashboard',
  '/report': 'nav.report',
  '/evacuation': 'nav.evacuation',
  '/tracking': 'nav.tracking',
  '/quick-dial': 'nav.quickDial',
  '/first-aid': 'nav.firstAid',
  '/profile': 'nav.profile',
  '/console': 'nav.console',
  '/about': 'nav.about',
  '/login': 'nav.login',
  '/signup': 'nav.signup',
  '/forgot': 'nav.forgot',
};

function LangToggle() {
  const { lang, setLang, t } = useT();
  return (
    <div className="lang" role="group" aria-label={t('lang.label')}>
      <button className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')} lang="en">
        EN
      </button>
      <button className={lang === 'fil' ? 'on' : ''} aria-pressed={lang === 'fil'} onClick={() => setLang('fil')} lang="fil">
        FIL
      </button>
    </div>
  );
}

function HighAlertBanner() {
  const { t } = useT();
  const alerts = useTable('alerts');
  const recent = alerts
    .filter((a) => a.alert_severity === 'High' && Date.now() - Date.parse(a.alert_timestamp) < 6 * 3600 * 1000)
    .sort((a, b) => Date.parse(b.alert_timestamp) - Date.parse(a.alert_timestamp))[0];
  const loc = useLocation();
  if (!recent || loc.pathname === '/dashboard') return null;
  return (
    <Link to="/dashboard" className="banner" role="alert">
      <Icon name="siren" size={20} />
      <span>
        <strong>{t('banner.high')}</strong> {alertTitle(recent, t)}. {alertBody(recent, t)}
      </span>
      <Icon name="chevron" size={18} />
    </Link>
  );
}

export function Shell() {
  const { t } = useT();
  const loc = useLocation();
  const nav = useNavigate();
  const user = useCurrentUser();

  // Hazard polling and the responder simulation run for as long as the app is open.
  useEffect(() => {
    refreshHazards();
    const poll = setInterval(refreshHazards, 5 * 60 * 1000);
    const sim = setInterval(() => tick(), 1000);
    const onVisible = () => {
      if (!document.hidden) {
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(poll);
      clearInterval(sim);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  const isHome = loc.pathname === '/';
  const titleKey = TITLES[loc.pathname];
  const canGoBack = !isHome && loc.pathname !== '/dashboard';

  return (
    <div className="app">
      <a href="#main" className="skip">
        {t('a11y.skip')}
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          {canGoBack ? (
            <button className="icon-btn on-dark" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/dashboard'))} aria-label={t('action.back')}>
              <Icon name="back" size={24} />
            </button>
          ) : (
            <Link to={user ? '/dashboard' : '/'} className="brand" aria-label="Ligtas Diliman">
              <img src="./favicon.svg" alt="" width="34" height="34" />
            </Link>
          )}
          <p className="topbar-title">{titleKey && canGoBack ? t(titleKey) : 'Ligtas Diliman'}</p>
          <LangToggle />
          <Link to={user ? '/profile' : '/login'} className="icon-btn on-dark" aria-label={user ? t('nav.profile') : t('nav.login')}>
            <Icon name="user" size={24} />
          </Link>
        </div>
      </header>

      <HighAlertBanner />

      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <p>{t('footer.disclaimer')}</p>
          <nav aria-label={t('footer.nav')}>
            <NavLink to="/about">{t('nav.about')}</NavLink>
            <NavLink to="/console">{t('nav.console')}</NavLink>
            <a href="tel:911">{t('footer.call911')}</a>
          </nav>
          <p className="footer-credit">{t('footer.credit')}</p>
        </div>
      </footer>
    </div>
  );
}
