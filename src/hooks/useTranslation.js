import { useTranslation } from "../contexts/TranslationContext.jsx";
import { useState, useEffect } from "react";

/**
 * Custom hook for translating text in components
 * @param {string} text - Text to translate
 * @param {Object} options - Translation options
 * @returns {string} - Translated text
 */
export const useTranslatedText = (text, options = {}) => {
  const { currentLanguage, t } = useTranslation();
  const [translatedText, setTranslatedText] = useState(text);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!text || currentLanguage === "en") {
      setTranslatedText(text);
      return;
    }

    setIsLoading(true);

    // Use the async translation function
    t(text, currentLanguage)
      .then((translated) => {
        setTranslatedText(translated);
        setIsLoading(false);
      })
      .catch(() => {
        setTranslatedText(text); // Fallback to original text
        setIsLoading(false);
      });
  }, [text, currentLanguage, t]);

  return {
    text: translatedText,
    isLoading,
    originalText: text,
  };
};

/**
 * Custom hook for translating multiple texts
 * @param {Array<string>} texts - Array of texts to translate
 * @returns {Object} - Object with translated texts and loading state
 */
export const useTranslatedTexts = (texts = []) => {
  const { currentLanguage, t } = useTranslation();
  const [translatedTexts, setTranslatedTexts] = useState(texts);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!texts.length || currentLanguage === "en") {
      setTranslatedTexts(texts);
      return;
    }

    setIsLoading(true);

    // Translate all texts
    Promise.all(texts.map((text) => t(text, currentLanguage)))
      .then(setTranslatedTexts)
      .catch(() => setTranslatedTexts(texts)) // Fallback to original texts
      .finally(() => setIsLoading(false));
  }, [texts, currentLanguage, t]);

  return {
    texts: translatedTexts,
    isLoading,
    originalTexts: texts,
  };
};

/**
 * Higher-order component that wraps a component with translation
 * @param {React.Component} Component - Component to wrap
 * @returns {React.Component} - Wrapped component with translation props
 */
export const withTranslation = (Component) => {
  return function TranslatedComponent(props) {
    const translationContext = useTranslation();

    return <Component {...props} translation={translationContext} />;
  };
};

export default {
  useTranslatedText,
  useTranslatedTexts,
  withTranslation,
};
