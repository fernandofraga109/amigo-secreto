import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async () => {
  // Default to pt-BR, can be overridden by user preference
  const locale = 'pt-BR';

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
