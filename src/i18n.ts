import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      dashboard: 'Dashboard',
      expenses: 'Expenses',
      analytics: 'Analytics',
      budget: 'Budget',
      gamification: 'Gamification',
      settings: 'Settings',
      add_expense: 'Add Expense',
      scan_receipt: 'Scan Receipt',
      prediction: 'Prediction',
      ai_coach: 'AI Coach',
      total_balance: 'Total Balance',
      monthly_budget: 'Monthly Budget',
      points: 'Points',
      level: 'Level',
      recent_transactions: 'Recent Transactions',
      categories: {
        food: 'Food',
        transport: 'Transport',
        shopping: 'Shopping',
        bills: 'Bills',
        entertainment: 'Entertainment',
        healthcare: 'Healthcare',
        other: 'Other'
      }
    }
  },
  hi: {
    translation: {
      dashboard: 'डैशबोर्ड',
      expenses: 'खर्च',
      analytics: 'विश्लेषण',
      budget: 'बजट',
      gamification: 'गेमिफिकेशन',
      settings: 'सेटिंग्स',
      add_expense: 'खर्च जोड़ें',
      scan_receipt: 'रसीद स्कैन करें',
      prediction: 'भविष्यवाणी',
      ai_coach: 'AI कोच',
      total_balance: 'कुल शेष',
      monthly_budget: 'मासिक बजट',
      points: 'अंक',
      level: 'स्तर',
      recent_transactions: 'हाल के लेनदेन',
      categories: {
        food: 'भोजन',
        transport: 'परिवहन',
        shopping: 'खरीदारी',
        bills: 'बिल',
        entertainment: 'मनोरंजन',
        healthcare: 'स्वास्थ्य सेवा',
        other: 'अन्य'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
