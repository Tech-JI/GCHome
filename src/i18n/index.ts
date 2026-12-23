export const locales = ['zh', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'zh';

export const translations = {
  zh: {
    htmlLang: 'zh-CN',
    description: '上海交通大学浦江国际学院学生一站式校园服务门户。',
  },
  en: {
    htmlLang: 'en',
    description: 'A campus service portal for students at SJTU Global College.',
  },
} as const satisfies Record<Locale, { htmlLang: string; description: string }>;

export function localePath(locale: Locale): string {
  return locale === defaultLocale ? '/' : `/${locale}/`;
}
