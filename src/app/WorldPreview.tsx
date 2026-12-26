import { lazy, Suspense } from 'react';
import { ErrorBoundary } from '../components/loading/ErrorBoundary';
import { WebGLFallback } from '../components/loading/WebGLFallback';
import { useWebGLSupport } from '../hooks/useWebGLSupport';
import { useTranslation } from '../i18n/useTranslation';

const WorldCanvas = lazy(() => import('../world/WorldCanvas'));

/** Interim host for the 3D world (reachable at #world-preview) until the guided journey UI exists. */
export default function WorldPreview() {
  const supported = useWebGLSupport();
  const { t } = useTranslation();
  if (!supported) return <WebGLFallback reason="unsupported" />;
  return (
    <main className="fixed inset-0">
      <a
        href="#top"
        className="absolute left-3 top-3 z-10 inline-flex min-h-11 items-center rounded-full bg-cream px-4 text-forest"
      >
        {t('ui.traditional')}
      </a>
      <ErrorBoundary fallback={<WebGLFallback reason="error" />}>
        <Suspense fallback={<p className="p-6">…</p>}>
          <WorldCanvas />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
