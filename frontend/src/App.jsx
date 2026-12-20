import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroScanner from './components/HeroScanner';
import ThreatLogSection from './components/ThreatLogSection';
import HowItWorks from './components/HowItWorks';
import {
  LANG_HTML_MAP,
  TRANSLATIONS,
  getInitialLanguage,
  persistLanguage,
} from './i18n/translations';

export default function App() {
  const [language, setLanguage] = useState(() => getInitialLanguage());
  const [dataVersion, setDataVersion] = useState(0);
  const copy = TRANSLATIONS[language] || TRANSLATIONS.EN;

  const bumpDataVersion = useCallback(() => {
    setDataVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    persistLanguage(language);
    document.documentElement.lang = LANG_HTML_MAP[language] || 'en';
    document.title = copy.meta.title;
  }, [language, copy.meta.title]);

  return (
    <div className="min-h-screen bg-obsidian text-ink-primary">
      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        copy={copy}
      />
      <main>
        <HeroScanner
          copy={copy}
          language={language}
          refreshToken={dataVersion}
          onDataChanged={bumpDataVersion}
        />
        <ThreatLogSection
          copy={copy}
          refreshToken={dataVersion}
          onDataChanged={bumpDataVersion}
        />
        <HowItWorks copy={copy} />
      </main>
    </div>
  );
}
