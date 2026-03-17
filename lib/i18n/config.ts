import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import en from './locales/en/common.json'
import nl from './locales/nl/common.json'
import fr from './locales/fr/common.json'

const resources = {
  en: { common: en },
  nl: { common: nl },
  fr: { common: fr },
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    defaultNS: 'common',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'omnicasa_language',
      caches: ['localStorage'],
    },
  })

export default i18n
