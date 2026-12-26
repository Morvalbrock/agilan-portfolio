import { translate, translateList } from './index';
import { useSettingsStore } from '../stores/useSettingsStore';

export function useTranslation() {
  const language = useSettingsStore((s) => s.language);
  return {
    language,
    t: (key: string) => translate(language, key),
    list: (key: string) => translateList(language, key),
  };
}
