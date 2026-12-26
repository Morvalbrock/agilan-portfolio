import { useTranslation } from '../../i18n/useTranslation';

export function Footer({ name }: { name: string }) {
  const { t } = useTranslation();
  return (
    <footer className="on-dark bg-forest py-8 text-cream">
      <div className="mx-auto w-full max-w-5xl px-4 text-sm sm:px-6">
        <p>
          © {new Date().getFullYear()} {name}
        </p>
        <p className="opacity-90">{t('footer.note')}</p>
      </div>
    </footer>
  );
}
