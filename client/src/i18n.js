import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      welcome: 'Welcome to Business Startup Hub!',
      dashboard: 'Dashboard',
      // Add more translations here
    },
  },
  fr: {
    translation: {
      welcome: 'Bienvenue sur Business Startup Hub!',
      dashboard: 'Tableau de bord',
      // Add more translations here
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
