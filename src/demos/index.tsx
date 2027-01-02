import { lazy } from 'react';
import type { DemoDef } from './catalog';

/** Each engine is its own lazy chunk, downloaded the first time one of its demos is shown. */
const StoreDemo = lazy(() => import('./StoreDemo'));
const BookingDemo = lazy(() => import('./BookingDemo'));
const SiteDemo = lazy(() => import('./SiteDemo'));
const AdminDemo = lazy(() => import('./AdminDemo'));
const ChatbotDemo = lazy(() => import('./ChatbotDemo'));

/**
 * Renders a demo from the catalogue on its engine. Wrap it in Suspense. `preview` shows the screen that
 * represents the demo best on a showcase card (a dashboard opens signed in).
 */
export function DemoView({ demo, preview = false }: { demo: DemoDef; preview?: boolean }) {
  switch (demo.engine) {
    case 'store':
      return <StoreDemo config={demo.config} />;
    case 'booking':
      return <BookingDemo config={demo.config} />;
    case 'site':
      return <SiteDemo config={demo.config} />;
    case 'admin':
      return <AdminDemo config={demo.config} signedIn={preview} />;
    case 'chatbot':
      return <ChatbotDemo config={demo.config} />;
  }
}
