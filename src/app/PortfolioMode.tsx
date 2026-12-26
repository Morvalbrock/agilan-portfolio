import { lazy, Suspense, useSyncExternalStore } from 'react';
import { publicData } from '../data';
import { useWebGLSupport } from '../hooks/useWebGLSupport';
import { TraditionalPortfolio } from '../traditional/TraditionalPortfolio';

const WorldPreview = lazy(() => import('./WorldPreview'));
const CharacterPreview = lazy(() => import('./CharacterPreview'));
const JourneyPreview = lazy(() => import('./JourneyPreview'));

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getHash = () => window.location.hash;

/**
 * Selects the experience. The traditional portfolio is the default and the 3D journey lives at #journey
 * ("Start My Journey", offered only when WebGL is available). #journey-preview is the same journey with a
 * diagnostic readout for tests; the world and character previews are unlinked inspection tools.
 */
export function PortfolioMode() {
  const hash = useSyncExternalStore(subscribe, getHash, () => '');
  const webgl = useWebGLSupport();
  if (hash === '#world-preview') {
    return (
      <Suspense fallback={null}>
        <WorldPreview />
      </Suspense>
    );
  }
  if (hash === '#character-preview') {
    return (
      <Suspense fallback={null}>
        <CharacterPreview />
      </Suspense>
    );
  }
  if (hash === '#journey' || hash === '#journey-preview') {
    return (
      <Suspense fallback={null}>
        <JourneyPreview debug={hash === '#journey-preview'} />
      </Suspense>
    );
  }
  return (
    <TraditionalPortfolio
      data={publicData}
      onStartJourney={
        webgl
          ? () => {
              window.location.hash = '#journey';
            }
          : undefined
      }
    />
  );
}
