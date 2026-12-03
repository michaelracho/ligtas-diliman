import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { LocationBar } from '../components/LocationBar';
import { Marker, MapView, ICONS } from '../components/MapView';
import { useT, useDocTitle } from '../i18n';
import { useCurrentUser } from '../data/auth';
import { INCIDENT_TYPES, createIncident, nearestEvacPoint } from '../data/ops';
import { shrinkImage } from '../data/image';
import { formatDistance } from '../data/geo';
import { setManualLocation, useLocation } from '../services/location';

const TYPE_ICON = { Medical: 'medical', Fire: 'fire', Security: 'shield', Hazard: 'warning', Other: 'help' };

export default function Report() {
  const { t } = useT();
  useDocTitle(t('nav.report'));
  const nav = useNavigate();
  const user = useCurrentUser();
  const loc = useLocation({ ask: true });
  const fileRef = useRef(null);
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [media, setMedia] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const evac = nearestEvacPoint(loc.pos);

  async function pickFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setMedia(await shrinkImage(file));
      setErrors((x) => ({ ...x, media: undefined }));
    } catch (err) {
      setErrors((x) => ({ ...x, media: err.message === 'too-large' ? 'err.fileLarge' : 'err.fileType' }));
    }
  }

  function submit(e) {
    e.preventDefault();
    const next = {};
    if (!type) next.type = 'err.reportType';
    if (description.trim().length < 5) next.description = 'err.reportDescription';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const inc = createIncident({
        user_id: user.user_id,
        type,
        description: description.trim(),
        lat: loc.pos.lat,
        lng: loc.pos.lng,
        media,
      });
      nav(`/tracking?incident=${inc.incident_id}&sent=1`, { replace: true });
    } catch (err) {
      setBusy(false);
      setErrors({ form: err.message === 'storage-full' ? 'err.storage' : 'err.generic' });
    }
  }

  return (
    <div className="page narrow">
      <form className="sheet" onSubmit={submit} noValidate>
        <h1 className="page-title">{t('report.title')}</h1>
        <p className="muted">{t('report.intro')}</p>

        <fieldset className={`typegroup${errors.type ? ' has-error' : ''}`}>
          <legend>{t('report.classification')}</legend>
          <div className="typegrid">
            {INCIDENT_TYPES.map((k) => (
              <label key={k} className={`typeopt${type === k ? ' on' : ''}`}>
                <input type="radio" name="type" value={k} checked={type === k} onChange={() => setType(k)} />
                <Icon name={TYPE_ICON[k]} size={26} />
                <span>{t(`incident.${k}`)}</span>
              </label>
            ))}
          </div>
          {errors.type && (
            <p className="field-error" role="alert">
              {t(errors.type)}
            </p>
          )}
        </fieldset>

        <Field id="desc" label={t('report.description')} error={errors.description} hint={t('report.descriptionHint')}>
          <textarea id="desc" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} aria-describedby="desc-err" maxLength={600} />
        </Field>

        <div className="field">
          <span className="label" id="media-label">
            {t('report.media')}
          </span>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={pickFile} aria-labelledby="media-label" />
          {media ? (
            <div className="attach">
              <img src={media} alt={t('report.mediaAlt')} />
              <button type="button" className="btn btn-ghost btn-small" onClick={() => setMedia(null)}>
                <Icon name="trash" size={16} /> {t('action.remove')}
              </button>
            </div>
          ) : (
            <button type="button" className="attach-btn" onClick={() => fileRef.current?.click()} aria-describedby="media-label">
              <Icon name="clip" size={28} />
              <span>{t('report.attach')}</span>
            </button>
          )}
          {errors.media && (
            <p className="field-error" role="alert">
              {t(errors.media)}
            </p>
          )}
        </div>

        <div className="field">
          <span className="label">{t('report.where')}</span>
          <LocationBar />
          <MapView className="map-sm" center={loc.pos} fit={[[loc.pos.lat, loc.pos.lng]]} fitKey={`${loc.source}`} onPick={setManualLocation} label={t('report.mapLabel')}>
            <Marker position={[loc.pos.lat, loc.pos.lng]} icon={ICONS.me} />
          </MapView>
          {evac && (
            <p className="muted small">
              {t('report.nearestEvac', { name: evac.point_name, d: formatDistance(evac.distance) })}
            </p>
          )}
        </div>

        <p className="muted small">{t('report.consent')}</p>
        {errors.form && (
          <p className="notice notice-error" role="alert">
            <Icon name="alert" size={18} /> {t(errors.form)}
          </p>
        )}
        <button className="btn btn-primary btn-lg btn-block" disabled={busy}>
          <Icon name="send" size={20} /> {t('report.submit')}
        </button>
        <p className="center small">
          <a href="tel:911">{t('report.callInstead')}</a>
        </p>
      </form>
    </div>
  );
}
