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
        className="flex items-center gap-2 text-gray-400 hover:text-white bg-[#0c131b] border border-gray-800 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
      >
        <Globe size={14} /> 
        <span className="uppercase">{lang}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-[#101922] border border-gray-800 rounded-lg shadow-xl overflow-hidden py-1">
          {languages.map(l => (
            <button
              key={l.code}
              onClick={() => changeLang(l.code)}
              className={`w-full text-left px-4 py-2 text-xs transition-colors ${lang === l.code ? 'bg-[#d8b65c]/10 text-[#d8b65c] font-bold' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}
            >
              {l.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
