/**
 * Google Translate API Service
 * Provides dynamic translation capabilities using Google Translate API
 */

class TranslationService {
  constructor() {
    // Use your own backend API for translation
    this.baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3001";
    // Remove trailing /api if it exists to avoid duplication
    this.baseUrl = this.baseUrl.replace(/\/api\/?$/, "");
    this.translationEndpoint = `${this.baseUrl}/api/translate`;

    // Cache to store translations to avoid repeated API calls
    this.translationCache = new Map();

    // Supported languages - only English and Spanish
    this.supportedLanguages = {
      en: "English",
      es: "Español",
    };

    // Initialize supported languages from backend
    this.initializeSupportedLanguages();
  }

  /**
   * Initialize supported languages from backend
   */
  async initializeSupportedLanguages() {
    try {
      const response = await fetch(`${this.translationEndpoint}/languages`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.languages) {
          this.supportedLanguages = data.languages;
        }
      }
    } catch (error) {
      console.warn("Failed to fetch supported languages from backend:", error);
      // Keep default languages as fallback
    }
  }

  /**
   * Get supported languages
   */
  getSupportedLanguages() {
    return this.supportedLanguages;
  }

  /**
   * Translate text using Google Translate API
   * @param {string} text - Text to translate
   * @param {string} targetLang - Target language code (es, hi, etc.)
   * @param {string} sourceLang - Source language code (default: 'en')
   * @returns {Promise<string>} - Translated text
   */
  async translateText(text, targetLang, sourceLang = "en") {
    // Return original text if target language is the same as source
    if (targetLang === sourceLang) {
      return text;
    }

    // Create cache key
    const cacheKey = `${text}_${sourceLang}_${targetLang}`;

    // Check cache first
    if (this.translationCache.has(cacheKey)) {
      return this.translationCache.get(cacheKey);
    }

    try {
      // Use your backend translation API
      const response = await fetch(`${this.translationEndpoint}/text`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          targetLang,
          sourceLang,
        }),
      });

      if (!response.ok) {
        throw new Error(`Translation API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Translation failed");
      }

      const translatedText = data.translatedText || text;

      // Cache the result
      this.translationCache.set(cacheKey, translatedText);

      return translatedText;
    } catch (error) {
      console.warn("Translation failed:", error.message);
      return text; // Return original text on failure
    }
  }

  /**
   * Translate multiple texts in batch
   * @param {Array<string>} texts - Array of texts to translate
   * @param {string} targetLang - Target language code
   * @param {string} sourceLang - Source language code
   * @returns {Promise<Array<string>>} - Array of translated texts
   */
  async translateBatch(texts, targetLang, sourceLang = "en") {
    // Return original texts if target language is the same as source
    if (targetLang === sourceLang) {
      return texts;
    }

    // Filter out empty texts
    const filteredTexts = texts.filter((text) => text && text.trim());

    if (filteredTexts.length === 0) {
      return texts;
    }

    try {
      // Use backend batch translation API
      const response = await fetch(`${this.translationEndpoint}/batch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          texts: filteredTexts,
          targetLang,
          sourceLang,
        }),
      });

      if (!response.ok) {
        throw new Error(`Batch translation API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Batch translation failed");
      }

      const translatedTexts = data.translatedTexts || texts;

      // Cache individual translations
      filteredTexts.forEach((text, index) => {
        if (translatedTexts[index]) {
          const cacheKey = `${text}_${sourceLang}_${targetLang}`;
          this.translationCache.set(cacheKey, translatedTexts[index]);
        }
      });

      return translatedTexts;
    } catch (error) {
      console.warn("Batch translation failed:", error.message);
      // Fallback to individual translations
      const promises = texts.map((text) =>
        this.translateText(text, targetLang, sourceLang)
      );
      return Promise.all(promises);
    }
  }

  /**
   * Clear translation cache
   */
  clearCache() {
    this.translationCache.clear();
  }

  /**
   * Get cache size
   */
  getCacheSize() {
    return this.translationCache.size;
  }

  /**
   * Detect text language (simplified detection based on common patterns)
   * @param {string} text - Text to analyze
   * @returns {string} - Detected language code
   */
  detectLanguage(text) {
    // Simple language detection based on character patterns
    if (/[\u0900-\u097F]/.test(text)) {
      return "hi"; // Hindi/Devanagari script
    }
    if (/[áéíóúñü¿¡]/i.test(text)) {
      return "es"; // Spanish characters
    }
    return "en"; // Default to English
  }

  /**
   * Check if language is supported
   * @param {string} langCode - Language code to check
   * @returns {boolean} - Whether language is supported
   */
  isLanguageSupported(langCode) {
    return langCode in this.supportedLanguages;
  }
}

// Create singleton instance
const translationService = new TranslationService();

export default translationService;
