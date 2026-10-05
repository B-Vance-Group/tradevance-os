import React, { useEffect, useState } from 'react';
import { localizeDocument } from './i18n';
import { Globe } from 'lucide-react';

export default function LanguageSwitcher() {
  const [lang, setLang] = useState('en');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Attempt to read language from localStorage on mount
    const saved = localStorage.getItem('tradevance-lang');
    if (saved) {
      setLang(saved);
      localizeDocument(saved as any);
    }
  }, []);

  const changeLang = (newLang: string) => {
    setLang(newLang);
    localStorage.setItem('tradevance-lang', newLang);
    localizeDocument(newLang as any);
    setOpen(false);
  };

  const languages = [
    { code: 'en', name: 'English (US)' },
    { code: 'id', name: 'Bahasa Indonesia' },
    { code: 'zh', name: '中文 (Simplified)' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'ar', name: 'العربية' },
    { code: 'ja', name: '日本語' },
    { code: 'ko', name: '한국어' },
    { code: 'pt', name: 'Português' },
    { code: 'ru', name: 'Русский' }
  ];

  return (
    <div className="relative z-50">
      <button 
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 dark:text-gray-400 text-gray-600 dark:hover:text-white hover:text-gray-900 dark:bg-[#0c131b] bg-white border dark:border-gray-800 border-gray-200 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
      >
        <Globe size={14} /> 
        <span className="uppercase">{lang}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-48 dark:bg-[#101922] bg-white border dark:border-gray-800 border-gray-200 rounded-lg shadow-xl overflow-hidden py-1">
          {languages.map(l => (
            <button
              key={l.code}
              onClick={() => changeLang(l.code)}
              className={`w-full text-left px-4 py-2 text-xs transition-colors ${lang === l.code ? 'bg-[#d8b65c]/10 text-[#d8b65c] font-bold' : 'dark:text-gray-300 text-gray-700 dark:hover:bg-gray-800 hover:bg-gray-100 dark:hover:text-white hover:text-gray-900'}`}
            >
              {l.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
