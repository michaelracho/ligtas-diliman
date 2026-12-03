import { useT } from '../i18n';

export function Field({ id, label, error, hint, children }) {
  const { t } = useT();
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && (
        <p className="field-error" id={`${id}-err`} role="alert">
          {t(error)}
        </p>
      )}
    </div>
  );
}
