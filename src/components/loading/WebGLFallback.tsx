import { LinkButton } from '../common/Button';
import { useTranslation } from '../../i18n/useTranslation';

/** Shown instead of the 3D world when WebGL is unavailable or the scene fails to load. */
export function WebGLFallback({ reason }: { reason: 'unsupported' | 'error' }) {
  const { t } = useTranslation();
  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-card border border-line bg-paper p-6 text-center"
    >
      <h2 className="mb-2 text-xl font-bold">{t(`fallback.${reason}.title`)}</h2>
      <p className="mb-4 text-muted">{t(`fallback.${reason}.body`)}</p>
      <LinkButton href="#about">{t('ui.traditional')}</LinkButton>
    </div>
  );
}
