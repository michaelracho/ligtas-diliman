import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { useT, useDocTitle } from '../i18n';
import { USER_TYPES, deleteAccount, logout, updateProfile, useCurrentUser } from '../data/auth';
import { useTable } from '../data/db';
import { formatDateTime } from '../data/format';
import { enableNotifications, notificationsEnabled, notificationsSupported } from '../services/notify';

export default function Profile() {
  const { t, lang } = useT();
  useDocTitle(t('nav.profile'));
  const nav = useNavigate();
  const user = useCurrentUser();
  const incidents = useTable('incidents');
  const [form, setForm] = useState({
    fullname: user.user_fullname,
    email: user.user_email,
    contact: user.user_contactnumber,
    type: user.user_type,
  });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notif, setNotif] = useState(notificationsEnabled());
  const set = (k) => (e) => {
    setSaved(false);
    setForm({ ...form, [k]: e.target.value });
  };

  const mine = incidents
    .filter((i) => i.user_id === user.user_id)
    .sort((a, b) => Date.parse(b.incident_timestamp) - Date.parse(a.incident_timestamp));

  function save(e) {
    e.preventDefault();
    try {
      updateProfile(user.user_id, form);
      setErrors({});
      setSaved(true);
    } catch (err) {
      setErrors(err.fields || { form: 'err.generic' });
    }
  }

  return (
    <div className="page narrow">
      <form className="sheet" onSubmit={save} noValidate>
        <div className="avatar" aria-hidden="true">
          <Icon name="user" size={44} />
        </div>
        <h1 className="page-title">{t('profile.title')}</h1>
        <Field id="fullname" label={t('auth.fullname')} error={errors.fullname}>
          <input id="fullname" value={form.fullname} onChange={set('fullname')} autoComplete="name" />
        </Field>
        <Field id="contact" label={t('auth.contact')} error={errors.contact} hint={t('profile.contactHint')}>
          <input id="contact" type="tel" inputMode="tel" value={form.contact} onChange={set('contact')} autoComplete="tel" />
        </Field>
        <Field id="email" label={t('auth.email')} error={errors.email}>
          <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        </Field>
        <Field id="type" label={t('auth.type')} error={errors.type}>
          <select id="type" value={form.type} onChange={set('type')}>
            {USER_TYPES.map((u) => (
              <option key={u} value={u}>
                {t(`type.${u}`)}
              </option>
            ))}
          </select>
        </Field>
        {errors.form && (
          <p className="notice notice-error" role="alert">
            {t(errors.form)}
          </p>
        )}
        {saved && (
          <p className="notice notice-ok" role="status">
            <Icon name="ok" size={18} /> {t('profile.saved')}
          </p>
        )}
        <button className="btn btn-primary btn-block">{t('profile.save')}</button>
      </form>

      <section className="sheet" aria-labelledby="my-h">
        <h2 id="my-h">{t('profile.reports')}</h2>
        {mine.length === 0 ? (
          <p className="muted">{t('profile.noReports')}</p>
        ) : (
          <ul className="history">
            {mine.slice(0, 10).map((i) => (
              <li key={i.incident_id}>
                <Link to={`/tracking?incident=${i.incident_id}`}>
                  <span>
                    <strong>{t(`incident.${i.incident_type}`)}</strong>
                    <span className="muted small block">{formatDateTime(i.incident_timestamp, lang)}</span>
                  </span>
                  <span className={`status status-${i.incident_status.toLowerCase()}`}>{t(`status.${i.incident_status}`)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="sheet" aria-labelledby="set-h">
        <h2 id="set-h">{t('profile.settings')}</h2>
        {notificationsSupported() && (
          <button
            className="btn btn-ghost btn-block"
            disabled={notif}
            onClick={async () => setNotif((await enableNotifications()) === 'granted')}
          >
            <Icon name={notif ? 'bellRing' : 'bell'} size={18} /> {notif ? t('feed.notifActive') : t('feed.notifOn')}
          </button>
        )}
        <button
          className="btn btn-ghost btn-block"
          onClick={() => {
            logout();
            nav('/', { replace: true });
          }}
        >
          <Icon name="logout" size={18} /> {t('profile.logout')}
        </button>
      </section>

      <section className="sheet" aria-labelledby="del-h">
        <h2 id="del-h">{t('profile.privacyTitle')}</h2>
        <p className="muted">{t('profile.privacyBody')}</p>
        {!confirmDelete ? (
          <button className="btn btn-ghost btn-block danger-text" onClick={() => setConfirmDelete(true)}>
            <Icon name="trash" size={18} /> {t('profile.delete')}
          </button>
        ) : (
          <div className="notice notice-error" role="alertdialog" aria-labelledby="del-q">
            <p id="del-q">
              <strong>{t('profile.deleteConfirm')}</strong> {t('profile.deleteBody')}
            </p>
            <div className="row">
              <button
                className="btn btn-danger"
                onClick={() => {
                  deleteAccount(user.user_id);
                  nav('/', { replace: true });
                }}
              >
                {t('profile.deleteYes')}
              </button>
              <button className="btn btn-light" onClick={() => setConfirmDelete(false)}>
                {t('action.cancel')}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
