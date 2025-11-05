import React from "react";
import { useTranslation } from "../src/contexts/TranslationContext.jsx";

const GoogleTranslator = () => {
  const { currentLanguage, translatePage, isTranslating, translationProgress } =
    useTranslation();

  // Toggle between English and Spanish
  const toggleLanguage = () => {
    const newLang = currentLanguage === "en" ? "es" : "en";
    translatePage(newLang);
  };

  const getLanguageInfo = (langCode) => {
    const languages = {
      en: { name: "English", flag: "🇺🇸" },
      es: { name: "Español", flag: "🇪🇸" },
    };
    return languages[langCode] || { name: langCode, flag: "🌐" };
  };

  const currentLangInfo = getLanguageInfo(currentLanguage);
  const otherLang = currentLanguage === "en" ? "es" : "en";
  const otherLangInfo = getLanguageInfo(otherLang);

  return (
    <div className="relative flex items-center space-x-2">
      {/* Simple Toggle Button */}
      <button
        onClick={toggleLanguage}
        className="flex items-center space-x-2 px-2 py-1 rounded-md bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors shadow-md"
        title={`Switch to ${otherLangInfo.name}`}
      >
        <span>{currentLangInfo.flag}</span>
        <span>{currentLangInfo.name}</span>
        <span className="text-xs opacity-75">⇄</span>
      </button>

      {/* Translation Progress Indicator */}
      {translationProgress && (
        <div className="absolute top-full left-0 mt-1 px-2 py-1 bg-gray-800 text-white text-xs rounded shadow-lg whitespace-nowrap z-50">
          {translationProgress}
        </div>
      )}
    </div>
  );
};

export default GoogleTranslator;
