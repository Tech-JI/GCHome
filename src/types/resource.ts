import type { Locale } from '../i18n';

export type LocalizedText = Record<Locale, string>;

export interface Resource {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  url: `https://${string}`;
}
