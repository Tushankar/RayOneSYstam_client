# Translation Persistence Test Guide

## Test Scenarios for Language Persistence

### Test 1: Language Choice Persistence on Reload

1. **Initial State**: Open the app (should default to English)
2. **Action**: Click the language toggle to switch to Spanish
3. **Verify**: Page content translates to Spanish
4. **Action**: Reload the page (F5 or Ctrl+R)
5. **Expected**: Page should load in Spanish (not English)

### Test 2: Language Persistence Across Navigation

1. **Setup**: Ensure language is set to Spanish
2. **Action**: Navigate to different pages (Dashboard, Profile, etc.)
3. **Expected**: All pages should display in Spanish
4. **Action**: Reload any page
5. **Expected**: Page should still be in Spanish

### Test 3: First-Time User Experience

1. **Setup**: Clear localStorage in browser dev tools:
   ```javascript
   localStorage.removeItem("preferredLanguage");
   localStorage.removeItem("hasUserTranslated");
   ```
2. **Action**: Reload the page
3. **Expected**: Page should load in English (default)
4. **Action**: Click toggle to Spanish
5. **Expected**: Page translates to Spanish
6. **Action**: Reload
7. **Expected**: Page loads in Spanish (persistence working)

### Test 4: Route Change Translation

1. **Setup**: Set language to Spanish
2. **Action**: Navigate between different routes (use React Router navigation)
3. **Expected**: New page content should automatically translate to Spanish
4. **Timing**: Translation should happen within 200ms of route change

### Test 5: New Content Translation

1. **Setup**: Set language to Spanish
2. **Action**: Trigger dynamic content loading (modals, new components)
3. **Expected**: New content should automatically translate to Spanish
4. **Timing**: Translation should happen within 50ms of content appearance

## localStorage Keys to Monitor

- `preferredLanguage`: "en" or "es"
- `hasUserTranslated`: "true" or "false"

## Console Commands for Testing

```javascript
// Check current localStorage state
console.log("Language:", localStorage.getItem("preferredLanguage"));
console.log("Has translated:", localStorage.getItem("hasUserTranslated"));

// Reset to first-time user state
localStorage.removeItem("preferredLanguage");
localStorage.removeItem("hasUserTranslated");
location.reload();

// Set to Spanish user state
localStorage.setItem("preferredLanguage", "es");
localStorage.setItem("hasUserTranslated", "true");
location.reload();
```

## Expected Behavior Summary

- **Default**: English for new users
- **Persistence**: Language choice survives browser refresh
- **Route Changes**: Translations apply to new pages automatically
- **Dynamic Content**: New content gets translated if user previously chose Spanish
- **Toggle**: Language toggle works bidirectionally (EN ↔ ES)
