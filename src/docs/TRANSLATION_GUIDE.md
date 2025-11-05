# Google Translate Integration

This document explains how to use the improved Google Translate integration in the application.

## Overview

The translation system now uses the **Google Translate API** instead of hardcoded translations, providing dynamic translation for:

- English (en) 🇺🇸
- Spanish (es) 🇪🇸
- Hindi (hi) 🇮🇳

## Key Features

✅ **Dynamic API Translation** - Uses Google Translate API instead of manual text  
✅ **Real-time Translation** - Translates content as you navigate between pages  
✅ **Automatic DOM Translation** - Automatically translates page content when language changes  
✅ **Translation Caching** - Caches translations to improve performance  
✅ **Three Language Support** - English, Spanish, and Hindi  
✅ **Loading States** - Shows translation progress to users

## How It Works

### 1. Translation Service (`src/services/translationService.js`)

- Handles Google Translate API calls
- Caches translations for performance
- Supports batch translation for efficiency

### 2. Translation Context (`src/contexts/TranslationContext.jsx`)

- Provides translation state to all components
- Automatically translates DOM content when language changes
- Listens for route changes and re-translates new content

### 3. Google Translator Component (`components/GoogleTranslator.jsx`)

- Updated UI with language flags and better dropdown
- Shows translation progress
- Supports all three languages

## Usage in Components

### Basic Usage - Automatic Translation

Most content will be automatically translated when users switch languages:

```jsx
function MyComponent() {
  return (
    <div>
      <h1>Welcome to our website</h1>
      <p>This content will be automatically translated</p>
    </div>
  );
}
```

### Using Translation Context

```jsx
import { useTranslation } from "../contexts/TranslationContext.jsx";

function MyComponent() {
  const { currentLanguage, translatePage, isTranslating } = useTranslation();

  return (
    <div>
      <p>Current language: {currentLanguage}</p>
      {/* The translation UI uses a short delay before showing a spinner and
          a watchdog to auto-clear if translation gets stuck. Use isTranslating
          to show optional progress, but keep UI tolerant to brief flashes. */}
      {isTranslating && <p>Translating... (transient)</p>}
    </div>
  );
}
```

### Using Translation Hook for Specific Text

```jsx
import { useTranslatedText } from "../hooks/useTranslation.js";

function MyComponent() {
  const { text, isLoading } = useTranslatedText("Hello World");

  return <div>{isLoading ? "Translating..." : text}</div>;
}
```

### Programmatic Translation

```jsx
import { useTranslation } from "../contexts/TranslationContext.jsx";

function MyComponent() {
  const { t, tSync } = useTranslation();

  const handleClick = async () => {
    // Async translation
    const translated = await t("Click me!");
    console.log(translated);

    // Sync translation (from cache)
    const cached = tSync("Click me!");
    console.log(cached);
  };

  return <button onClick={handleClick}>Translate</button>;
}
```

### Preventing Translation

Add `data-no-translate` attribute to elements you don't want translated:

```jsx
<div data-no-translate>This content will not be translated</div>
```

## Translation Flow

1. **User clicks language in GoogleTranslator**
2. **TranslationContext updates currentLanguage**
3. **DOM walker finds all text nodes**
4. **Texts are sent to Google Translate API in batches**
5. **Translated texts replace original content**
6. **Translation is cached for future use**

## Performance Optimizations

- **Batch Processing**: Multiple texts translated in single API call
- **Caching**: Translations stored to avoid repeated API calls
- **Debouncing**: Prevents excessive API calls during rapid changes
- **Selective Translation**: Only translates visible content

## Error Handling

- Falls back to original text if translation fails
- Shows user-friendly error messages
- Logs warnings for debugging
- Graceful degradation when API is unavailable

## Adding New Languages

To add a new language, update the `supportedLanguages` object in `translationService.js`:

```javascript
this.supportedLanguages = {
  en: "English",
  es: "Español",
  hi: "हिन्दी",
  fr: "Français", // Add French
  de: "Deutsch", // Add German
};
```

## Testing

Use the `TranslationDemo` component to test translation functionality:

```jsx
import TranslationDemo from "../components/TranslationDemo.jsx";

// Use in your routes or pages
<TranslationDemo />;
```

## Troubleshooting

### Translation Not Working

1. Check browser console for API errors
2. Verify internet connection
3. Check if text has `data-no-translate` attribute

### Slow Translation

1. Clear translation cache: `clearTranslationCache()`
2. Check network speed
3. Consider pre-translating common phrases

### Missing Translations

1. Check if language is supported
2. Verify Google Translate API access
3. Check for special characters or formatting

## API Limits

The current implementation uses the free Google Translate endpoint. For production use, consider:

- Using Google Translate API with proper authentication
- Implementing rate limiting
- Adding retry logic for failed requests
- Monitoring API usage

## Migration from Old System

The old hardcoded translation system has been completely replaced. No manual translation dictionaries are needed anymore - everything is handled by the Google Translate API dynamically.
