import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { useT, useDocTitle } from '../i18n';
import { USER_TYPES, login, register, resetPassword } from '../data/auth';

function PasswordInput({ id, value, onChange, autoComplete, describedBy }) {
  const { t } = useT();
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} aria-describedby={describedBy} required />
      <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? t('auth.hidePw') : t('auth.showPw')}>
        <Icon name={show ? 'eyeOff' : 'eye'} size={20} />
      </button>
    </div>
  );
}

function Shellcard({ title, children, reason }) {
  const { t } = useT();
  return (
    <div className="page narrow">
      <div className="authcard">
        <img src="./favicon.svg" alt="" width="64" height="64" className="authlogo" />
        <h1>{title}</h1>
        {reason && (
          <p className="notice" role="status">
            <Icon name="info" size={18} /> {t(`auth.reason.${reason}`)}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

export function Login() {
  const { t } = useT();
  useDocTitle(t('nav.login'));
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.email, form.password);
      nav(loc.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.code || (err.message === 'insecure-context' ? 'err.insecure' : 'err.generic'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shellcard title={t('auth.welcome')} reason={loc.state?.reason}>
      <form onSubmit={submit} noValidate>
        <Field id="email" label={t('auth.email')}>
          <input id="email" type="email" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </Field>
        <Field id="password" label={t('auth.password')}>
          <PasswordInput id="password" value={form.password} autoComplete="current-password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <p className="right">
          <Link to="/forgot">{t('auth.forgot')}</Link>
        </p>
        {error && (
          <p className="notice notice-error" role="alert">
            <Icon name="alert" size={18} /> {t(error)}
          </p>
        )}
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? t('auth.loggingIn') : t('auth.login')}
        </button>
      </form>
      <p className="center muted">{t('auth.noAccount')}</p>
      <Link to="/signup" className="btn btn-ghost btn-block" state={loc.state}>
        {t('auth.signup')}
      </Link>
      <p className="center small">
        <Link to="/dashboard">{t('auth.guest')}</Link>
      </p>
    </Shellcard>
  );
}

export function Signup() {
  const { t } = useT();
  useDocTitle(t('nav.signup'));
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ fullname: '', email: '', contact: '', type: 'Student', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await register(form);
      nav(loc.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setErrors(err.fields || { form: err.message === 'insecure-context' ? 'err.insecure' : err.message === 'storage-full' ? 'err.storage' : 'err.generic' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shellcard title={t('auth.createAccount')}>
      <form onSubmit={submit} noValidate>
        <Field id="fullname" label={t('auth.fullname')} error={errors.fullname}>
          <input id="fullname" autoComplete="name" value={form.fullname} onChange={set('fullname')} aria-describedby="fullname-err" required />
        </Field>
        <Field id="email" label={t('auth.email')} error={errors.email} hint={t('auth.emailHint')}>
          <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} aria-describedby="email-err" required />
        </Field>
        <Field id="contact" label={t('auth.contact')} error={errors.contact} hint={t('auth.contactHint')}>
          <input id="contact" type="tel" inputMode="tel" autoComplete="tel" placeholder="09XX XXX XXXX" value={form.contact} onChange={set('contact')} aria-describedby="contact-err" required />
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
        <Field id="password" label={t('auth.password')} error={errors.password} hint={t('auth.passwordHint')}>
          <PasswordInput id="password" value={form.password} autoComplete="new-password" onChange={set('password')} describedBy="password-err" />
        </Field>
        <p className="muted small">{t('auth.privacy')}</p>
        {errors.form && (
          <p className="notice notice-error" role="alert">
            <Icon name="alert" size={18} /> {t(errors.form)}
          </p>
        )}
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? t('auth.creating') : t('auth.signup')}
        </button>
      </form>
      <p className="center muted">{t('auth.haveAccount')}</p>
      <Link to="/login" className="btn btn-ghost btn-block" state={loc.state}>
        {t('auth.login')}
      </Link>
    </Shellcard>
  );
}

export function Forgot() {
  const { t } = useT();
  useDocTitle(t('nav.forgot'));
  const [form, setForm] = useState({ email: '', contact: '', password: '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErrors({});
    try {
      await resetPassword(form.email, form.contact, form.password);
      setDone(true);
    } catch (err) {
      setErrors(err.fields || { form: err.code || 'err.generic' });
    }
  }

  return (
    <Shellcard title={t('auth.resetTitle')}>
      {done ? (
        <>
          <p className="notice notice-ok" role="status">
            <Icon name="ok" size={18} /> {t('auth.resetDone')}
          </p>
          <Link to="/login" className="btn btn-primary btn-block">
            {t('auth.login')}
          </Link>
        </>
      ) : (
        <form onSubmit={submit} noValidate>
          <p className="muted">{t('auth.resetIntro')}</p>
          <Field id="email" label={t('auth.email')}>
            <input id="email" type="email" value={form.email} onChange={set('email')} required />
          </Field>
          <Field id="contact" label={t('auth.contact')}>
            <input id="contact" type="tel" inputMode="tel" value={form.contact} onChange={set('contact')} required />
          </Field>
          <Field id="password" label={t('auth.newPassword')} error={errors.password} hint={t('auth.passwordHint')}>
            <PasswordInput id="password" value={form.password} autoComplete="new-password" onChange={set('password')} describedBy="password-err" />
          </Field>
          {errors.form && (
            <p className="notice notice-error" role="alert">
              <Icon name="alert" size={18} /> {t(errors.form)}
            </p>
          )}
          <button className="btn btn-primary btn-block">{t('auth.resetAction')}</button>
        </form>
      )}
    </Shellcard>
  );
}
