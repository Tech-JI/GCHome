import type { Locale } from '../i18n';
export type LocalizedText = Record<Locale, string>;
export const categories = [
  'academics',
  'campus',
  'services',
  'opportunities',
  'digital',
  'community',
] as const;
export type Category = (typeof categories)[number];
export interface Resource {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  category: Category;
  provider: 'GC' | 'SJTU' | 'TechJI';
  accessType: 'web' | 'tool' | 'portal' | 'app' | 'wechat' | 'miniProgram';
  authentication: 'none' | 'unknown' | 'jAccount' | 'WeChat';
  keywords: string[];
  source: string;
  url?: string;
  appPath?: LocalizedText | null;
  wechatId?: string;
  entryNote?: LocalizedText;
  relatedGuide?: string;
  lastVerified: string | null;
  status: 'pending' | 'active' | 'archived';
}
