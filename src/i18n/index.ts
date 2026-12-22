export const locales = ['zh', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'zh';

export const translations = {
  zh: {
    htmlLang: 'zh-CN',
    description: '上海交通大学浦江国际学院学生导航。',
  },
  en: {
    htmlLang: 'en',
    description: 'A navigation website for students at SJTU Global College.',
  },
} as const satisfies Record<Locale, { htmlLang: string; description: string }>;

export function localePath(locale: Locale): string {
  return locale === defaultLocale ? '/' : `/${locale}/`;
}
