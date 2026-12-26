import {getRequestConfig, setRequestLocale} from 'next-intl/server';
import {routing, type Locale} from './routing';

export default getRequestConfig(async ({requestLocale}) => {
  // This typically corresponds to the `[locale]` segment
  let locale = await requestLocale;

  // Ensure that a valid locale is used
  if (!locale || !routing.locales.includes(locale as Locale)) {
    locale = routing.defaultLocale;
  }

  setRequestLocale(locale);

  return {
    locale,
    messages: (await import(`./message/${locale}.json`)).default,
  };
});
