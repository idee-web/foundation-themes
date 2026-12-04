/**
 * Idee-Web brand marks are static files, one per language.
 * Directus brand_logo is ignored so an empty or stale CMS file cannot replace them.
 */

const BRAND_LOGO_BY_LANG: Record<string, string> = {
  fr: '/images/logos/logo-fr.svg',
  en: '/images/logos/logo-en.svg',
  de: '/images/logos/logo-de.svg',
  es: '/images/logos/logo-es.svg',
  it: '/images/logos/logo-it.svg',
};

const BRAND_LOGO_DARK_BY_LANG: Record<string, string> = {
  fr: '/images/logos/logo-dark-fr.svg',
  en: '/images/logos/logo-dark-en.svg',
  de: '/images/logos/logo-dark-de.svg',
  es: '/images/logos/logo-dark-es.svg',
  it: '/images/logos/logo-dark-it.svg',
};

function normalizeLogoLang(lang?: string | null): string {
  const prefix = (lang ?? 'fr').trim().toLowerCase().split('-')[0] ?? 'fr';
  return prefix in BRAND_LOGO_BY_LANG ? prefix : 'fr';
}

/**
 * Header logo on a light background.
 *
 * @param _brandLogoId - Unused. Kept so the theme call site matches the socle.
 * @param lang - Short or full locale code.
 */
export function resolveBrandLogoSrc(_brandLogoId?: string | null, lang?: string | null): string {
  return BRAND_LOGO_BY_LANG[normalizeLogoLang(lang)] ?? '/images/logos/logo-fr.svg';
}

/**
 * Footer logo on a dark background.
 *
 * @param _brandLogoId - Unused. Kept so the theme call site matches the socle.
 * @param lang - Short or full locale code.
 */
export function resolveBrandLogoDarkSrc(_brandLogoId?: string | null, lang?: string | null): string {
  return BRAND_LOGO_DARK_BY_LANG[normalizeLogoLang(lang)] ?? '/images/logos/logo-dark-fr.svg';
}
