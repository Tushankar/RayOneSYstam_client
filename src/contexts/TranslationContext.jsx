import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import translationService from "../services/translationService.js";

const TranslationContext = createContext();

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error("useTranslation must be used within a TranslationProvider");
  }
  return context;
};

export const TranslationProvider = ({ children }) => {
  // Initialize language from localStorage or default to English
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("preferredLanguage");
    return savedLanguage && ["en", "es"].includes(savedLanguage)
      ? savedLanguage
      : "en";
  });

  const [originalTexts, setOriginalTexts] = useState(new Map());
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationProgress, setTranslationProgress] = useState(null);

  // Track the last translation time to prevent redundant translations
  const [lastTranslationTime, setLastTranslationTime] = useState(0);
  const [lastTranslatedPath, setLastTranslatedPath] = useState("");

  // Track translated content to avoid re-translation
  const [translatedContentSignature, setTranslatedContentSignature] =
    useState("");

  // A session id used to cancel/ignore stale translation runs when the user toggles
  // language rapidly or requests a different action (e.g., restore to English).
  const translationSession = useRef(0);
  // Watchdog timer ref to auto-clear the translating state if something gets stuck
  const translatingWatchdog = useRef(null);

  // When switching back to English we set a short lock to prevent delayed
  // timers or other tabs from immediately re-applying Spanish. This is a
  // defensive measure against races and cross-tab races.
  const translationBlockUntilRef = useRef(0);

  // Refs to keep latest values available to long-lived callbacks (observers/listeners)
  // This prevents stale closures (for example: a MutationObserver created while
  // Spanish was active calling translate again after the user switched to English).
  const currentLanguageRef = useRef(currentLanguage);
  const isTranslatingRef = useRef(isTranslating);
  const lastTranslationTimeRef = useRef(lastTranslationTime);
  // hasUserTranslated is declared further down; avoid reading it before init
  const hasUserTranslatedRef = useRef(false);

  const clearWatchdog = () => {
    if (translatingWatchdog.current) {
      clearTimeout(translatingWatchdog.current);
      translatingWatchdog.current = null;
    }
  };

  const startTranslating = (progressText = "") => {
    clearWatchdog();
    setIsTranslating(true);
    setTranslationProgress(progressText);
    // Auto-clear after 12s to avoid stuck spinner
    translatingWatchdog.current = setTimeout(() => {
      console.warn(
        "Translation watchdog timed out, clearing translating state"
      );
      // Bump session to cancel stale work
      translationSession.current += 1;
      setIsTranslating(false);
      setTranslationProgress(null);
      translatingWatchdog.current = null;
    }, 12000);
  };

  const stopTranslating = () => {
    clearWatchdog();
    setIsTranslating(false);
  };

  // Initialize hasUserTranslated based on saved state
  const [hasUserTranslated, setHasUserTranslated] = useState(() => {
    const savedState = localStorage.getItem("hasUserTranslated");
    const savedLanguage = localStorage.getItem("preferredLanguage");

    // If we have explicit saved state, use it
    if (savedState !== null) {
      return savedState === "true";
    }

    // If language is English, user has not requested translation
    if (savedLanguage === "en") {
      return false;
    }

    // Otherwise, infer from saved language (backward compatibility)
    return savedLanguage && savedLanguage !== "en";
  }); // Only support English and Spanish
  const supportedLanguages = { en: "English", es: "Español" };
  const availableLanguages = ["en", "es"];
  // Toggle to enable/disable automatic background translations. Set to false
  // to only allow manual translation via the UI toggle. Disabling this stops
  // path watchers, mutation observers and storage-based auto-translates.
  const AUTO_TRANSLATE = true;

  // Generate a simple signature of page content to detect changes
  const generateContentSignature = () => {
    const textContent = document.body.textContent || "";
    const path = window.location.pathname;
    // Simple hash-like signature based on content length and path
    return `${path}-${textContent.length}-${textContent.substring(0, 100)}`;
  };

  // Save language preference and translation state to localStorage
  useEffect(() => {
    localStorage.setItem("preferredLanguage", currentLanguage);
  }, [currentLanguage]);

  useEffect(() => {
    localStorage.setItem("hasUserTranslated", hasUserTranslated.toString());
  }, [hasUserTranslated]);

  // Handle initial page load translation if user previously selected non-English
  useEffect(() => {
    if (!AUTO_TRANSLATE) return;
    console.info(
      `[Translation] mount: currentLanguage=${currentLanguage} hasUserTranslated=${hasUserTranslated} session=${translationSession.current}`
    );

    // If we just reloaded to restore English, skip auto-translating on mount.
    const skipRestore = sessionStorage.getItem("restoredByReload");
    if (skipRestore) {
      sessionStorage.removeItem("restoredByReload");
      console.info(
        "[Translation] skipping auto-translate after reload restore"
      );
      return;
    }

    if (hasUserTranslated && currentLanguage !== "en") {
      // Delay translation to ensure DOM is ready on page load
      console.info(
        `[Translation] scheduling initial translate to ${currentLanguage} in 500ms (session ${translationSession.current})`
      );
      const timer = setTimeout(() => {
        console.info(
          `[Translation] running initial scheduled translate (session ${translationSession.current}) to ${currentLanguage}`
        );
        translatePageContent(currentLanguage);
      }, 500); // Longer delay for initial load
      return () => {
        console.info("[Translation] clearing initial translate timer");
        clearTimeout(timer);
      };
    }
  }, []); // Only run once on mount

  useEffect(() => {
    if (!AUTO_TRANSLATE) return;
    // Only auto-translate if user has explicitly requested translation and language is not English
    if (hasUserTranslated && currentLanguage !== "en") {
      // Delay translation to ensure DOM is ready
      console.info(
        `[Translation] scheduling translate due to state change to ${currentLanguage} (hasUserTranslated=${hasUserTranslated}) session=${translationSession.current}`
      );
      const timer = setTimeout(() => {
        console.info(
          `[Translation] running scheduled translate after state change (session ${translationSession.current}) to ${currentLanguage}`
        );
        translatePageContent(currentLanguage);
      }, 100);
      return () => {
        console.info(
          "[Translation] clearing scheduled translate due to state change"
        );
        clearTimeout(timer);
      };
    }
  }, [currentLanguage, hasUserTranslated]);

  // Listen for storage events (other tabs) and ignore changes when we are
  // in a short protection window (translationBlockUntilRef).
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "preferredLanguage") {
        const blockedUntil = translationBlockUntilRef.current || 0;
        if (Date.now() < blockedUntil) {
          console.info(
            `[Translation] Ignoring external preferredLanguage change to ${e.newValue} due to block until ${blockedUntil}`
          );
          return;
        }
        // If outside the block, allow normal behavior: update state to reflect storage
        if (e.newValue && ["en", "es"].includes(e.newValue)) {
          currentLanguageRef.current = e.newValue;
          setCurrentLanguage(e.newValue);
          // If switching to English, also reset hasUserTranslated
          if (e.newValue === "en") {
            hasUserTranslatedRef.current = false;
            setHasUserTranslated(false);
          }
        }
      }
      if (e.key === "hasUserTranslated") {
        // same guard for hasUserTranslated
        const blockedUntil = translationBlockUntilRef.current || 0;
        if (Date.now() < blockedUntil) return;
        if (e.newValue !== null) {
          const parsed = e.newValue === "true";
          hasUserTranslatedRef.current = parsed;
          setHasUserTranslated(parsed);
        }
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Keep refs in sync with state so long-lived callbacks see the latest values
  useEffect(() => {
    currentLanguageRef.current = currentLanguage;
  }, [currentLanguage]);

  useEffect(() => {
    isTranslatingRef.current = isTranslating;
  }, [isTranslating]);

  useEffect(() => {
    lastTranslationTimeRef.current = lastTranslationTime;
  }, [lastTranslationTime]);

  useEffect(() => {
    hasUserTranslatedRef.current = hasUserTranslated;
  }, [hasUserTranslated]);

  // Lightweight pathname watcher: some navigation methods may not trigger
  // our earlier pushState/replaceState hooks reliably in all situations.
  // When the user has translated and language is non-English, poll the
  // pathname occasionally and retrigger translation for new routes.
  useEffect(() => {
    if (!AUTO_TRANSLATE) return;
    // Exit early if user hasn't asked for translation or they are in English
    if (!hasUserTranslatedRef.current || currentLanguageRef.current === "en")
      return;

    let lastPath =
      window.location.pathname + window.location.search + window.location.hash;
    const interval = setInterval(() => {
      const nowPath =
        window.location.pathname +
        window.location.search +
        window.location.hash;
      if (nowPath !== lastPath) {
        lastPath = nowPath;
        // small delay to allow DOM updates
        setTimeout(() => {
          // check refs to avoid translating if language changed back to English
          console.info(
            `[Translation] pathname watcher detected navigation to ${nowPath} (session ${translationSession.current}) currentRef=${currentLanguageRef.current} hasUserTranslatedRef=${hasUserTranslatedRef.current}`
          );
          if (
            hasUserTranslatedRef.current &&
            currentLanguageRef.current !== "en"
          ) {
            translatePageContent(currentLanguageRef.current);
          }
        }, 200);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [currentLanguage, hasUserTranslated]);

  // Listen for route changes and re-translate (only if user has explicitly translated)
  useEffect(() => {
    if (!AUTO_TRANSLATE) return;

    if (hasUserTranslatedRef.current && currentLanguageRef.current !== "en") {
      let routeChangeTimeout;

      const handleRouteChange = () => {
        clearTimeout(routeChangeTimeout);
        routeChangeTimeout = setTimeout(() => {
          const currentPath = window.location.pathname;
          // Always translate on route change if user has Spanish selected
          console.info(
            `[Translation] Route change detected -> ${currentPath} (session ${translationSession.current}) currentRef=${currentLanguageRef.current} hasUserTranslatedRef=${hasUserTranslatedRef.current}`
          );
          // Reset tracking refs/state and only translate if still applicable
          setLastTranslationTime(0);
          setLastTranslatedPath("");
          setTranslatedContentSignature("");
          if (
            hasUserTranslatedRef.current &&
            currentLanguageRef.current !== "en"
          ) {
            translatePageContent(currentLanguageRef.current);
          }
        }, 800); // Longer delay for route changes to ensure DOM is ready
      };

      // Listen for browser navigation
      window.addEventListener("popstate", handleRouteChange);

      // Listen for programmatic navigation (React Router)
      const originalPushState = history.pushState;
      const originalReplaceState = history.replaceState;

      history.pushState = function (...args) {
        originalPushState.apply(history, args);
        handleRouteChange();
      };

      history.replaceState = function (...args) {
        originalReplaceState.apply(history, args);
        handleRouteChange();
      };

      return () => {
        window.removeEventListener("popstate", handleRouteChange);
        history.pushState = originalPushState;
        history.replaceState = originalReplaceState;
        clearTimeout(routeChangeTimeout);
      };
    }
  }, [currentLanguage, hasUserTranslated]);

  // Set up MutationObserver to translate new content as it's added (only if user has explicitly translated)
  useEffect(() => {
    if (!AUTO_TRANSLATE) return;
    // Only observe mutations when the user has translated and language isn't English
    if (!hasUserTranslatedRef.current || currentLanguageRef.current === "en")
      return;

    let mutationTimeout;
    const observer = new MutationObserver((mutations) => {
      let hasSignificantChange = false;

      mutations.forEach((mutation) => {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Only consider it significant if it's not a tiny change
              const element = node;
              if (
                element.textContent &&
                element.textContent.trim().length > 10
              ) {
                hasSignificantChange = true;
              }
            }
          });
        }
      });

      // Debounce mutations to avoid excessive translations
      if (hasSignificantChange && !isTranslatingRef.current) {
        clearTimeout(mutationTimeout);
        mutationTimeout = setTimeout(() => {
          const now = Date.now();
          // Only translate if we haven't translated recently and language still requires translation
          if (
            now - lastTranslationTimeRef.current > 2000 &&
            hasUserTranslatedRef.current &&
            currentLanguageRef.current !== "en"
          ) {
            console.info(
              `[Translation] MutationObserver scheduling translate (session ${translationSession.current}) currentRef=${currentLanguageRef.current} hasUserTranslatedRef=${hasUserTranslatedRef.current}`
            );
            translatePageContent(currentLanguageRef.current);
          }
        }, 200); // Increased debounce time
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      clearTimeout(mutationTimeout);
    };
  }, [currentLanguage, isTranslating, hasUserTranslated, lastTranslationTime]);

  /**
   * Translate DOM elements using Google Translate API
   */
  const translateElement = async (
    element,
    targetLang,
    sourceTexts = new Map()
  ) => {
    if (!element || targetLang === "en") return sourceTexts;

    // Handle text nodes
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          // Skip empty text nodes and those in script/style tags
          if (!node.textContent.trim()) return NodeFilter.FILTER_REJECT;
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(parent.tagName))
            return NodeFilter.FILTER_REJECT;
          if (parent.closest("[data-no-translate]"))
            return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      },
      false
    );

    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      textNodes.push(node);
    }

    // Collect texts to translate
    const textsToTranslate = [];
    const nodeTextMap = new Map();

    textNodes.forEach((textNode) => {
      const content = textNode.textContent.trim();
      if (content && content.length > 0) {
        // Store original text if translating away from English
        if (targetLang !== "en" && !sourceTexts.has(textNode)) {
          sourceTexts.set(textNode, content);
        }

        // If translating back to English, restore original
        if (targetLang === "en" && sourceTexts.has(textNode)) {
          textNode.textContent = sourceTexts.get(textNode);
        } else if (targetLang !== "en") {
          textsToTranslate.push(content);
          nodeTextMap.set(content, textNode);
        }
      }
    });

    // Translate texts in batch
    if (textsToTranslate.length > 0) {
      try {
        const translatedTexts = await translationService.translateBatch(
          textsToTranslate,
          targetLang,
          "en"
        );

        // Apply translations
        translatedTexts.forEach((translatedText, index) => {
          const originalText = textsToTranslate[index];
          const textNode = nodeTextMap.get(originalText);
          if (textNode && translatedText !== originalText) {
            textNode.textContent = textNode.textContent.replace(
              originalText,
              translatedText
            );
          }
        });
      } catch (error) {
        console.warn("Batch translation failed:", error);
      }
    }

    // Handle attributes
    const attributeElements = element.querySelectorAll(
      "[title], [placeholder], [aria-label]"
    );

    for (const el of attributeElements) {
      for (const attr of ["title", "placeholder", "aria-label"]) {
        const value = el.getAttribute(attr);
        if (value && value.trim()) {
          // Store original
          const key = `${el}_${attr}`;
          if (targetLang !== "en" && !sourceTexts.has(key)) {
            sourceTexts.set(key, value);
          }

          // Translate or restore
          if (targetLang === "en" && sourceTexts.has(key)) {
            el.setAttribute(attr, sourceTexts.get(key));
          } else if (targetLang !== "en") {
            try {
              const translatedValue = await translationService.translateText(
                value,
                targetLang,
                "en"
              );
              if (translatedValue !== value) {
                el.setAttribute(attr, translatedValue);
              }
            } catch (error) {
              console.warn(`Failed to translate ${attr}:`, error);
            }
          }
        }
      }
    }

    return sourceTexts;
  };

  const restoreOriginalText = () => {
    // Make this async so we can yield to the browser and allow the
    // isTranslating UI (spinner) to render before we do heavy DOM work.
    (async () => {
      // Start a new translation session; this will cause any older async
      // translation work to become stale and abort early when they check the
      // session id below.
      const session = ++translationSession.current;

      startTranslating("Restoring key sections...");

      // Yield to the browser so the spinner/indicator can paint
      await new Promise((resolve) => requestAnimationFrame(resolve));

      // If a newer session started while we yielded, abort early so the newer
      // action can take over and keep UI responsive.
      if (session !== translationSession.current) {
        stopTranslating();
        return;
      }

      try {
        // First restore navbar, hero, RayOne intro, and reviews
        const navbar = document.querySelector(
          'nav, [role="navigation"], header'
        );
        const hero =
          document.getElementById("hero") ||
          document.querySelector('[id*="hero"], .hero, [class*="hero"]');
        const rayoneIntro = Array.from(
          document.querySelectorAll("section")
        ).find(
          (section) =>
            section.textContent &&
            section.textContent.includes("Be among the first entrepreneurs")
        );
        const reviews =
          document.getElementById("reviews-section") ||
          document.querySelector(
            '[id*="reviews"], .reviews, [class*="reviews"]'
          );

        originalTexts.forEach((originalText, node) => {
          if (typeof node === "string" && node.includes("_")) {
            // Handle attributes (skipped for now)
          } else if (node && node.textContent !== undefined) {
            // Prioritize navbar, hero, RayOne intro, and reviews elements
            const isInNavbar = navbar && navbar.contains(node);
            const isInHero = hero && hero.contains(node);
            const isInRayoneIntro = rayoneIntro && rayoneIntro.contains(node);
            const isInReviews = reviews && reviews.contains(node);

            if (isInNavbar || isInHero || isInRayoneIntro || isInReviews) {
              node.textContent = originalText;
            }
          }
        });

        setTranslationProgress("Restoring remaining content...");

        // Slight yield to keep UI responsive when restoring a lot of nodes
        await new Promise((resolve) => setTimeout(resolve, 8));

        if (session !== translationSession.current) {
          stopTranslating();
          return;
        }

        // Then restore all other text
        let restoredCount = 0;
        originalTexts.forEach((originalText, node) => {
          if (typeof node === "string" && node.includes("_")) {
            // Handle attributes (skipped)
          } else if (node && node.textContent !== undefined) {
            node.textContent = originalText;
            restoredCount++;
          }
        });

        // If nothing (or very little) was restored via stored references,
        // attempt a fallback: translate the current page content back to
        // English using the translation service (reverse translation).
        // This works even if the DOM nodes changed since the original
        // translation was applied.
        if (restoredCount < 5) {
          try {
            const walker = document.createTreeWalker(
              document.body,
              NodeFilter.SHOW_TEXT,
              {
                acceptNode: (node) => {
                  if (!node.textContent.trim()) return NodeFilter.FILTER_REJECT;
                  const parent = node.parentElement;
                  if (!parent) return NodeFilter.FILTER_REJECT;
                  if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(parent.tagName))
                    return NodeFilter.FILTER_REJECT;
                  if (parent.closest("[data-no-translate]"))
                    return NodeFilter.FILTER_REJECT;
                  return NodeFilter.FILTER_ACCEPT;
                },
              },
              false
            );

            const textNodes = [];
            let tn;
            while ((tn = walker.nextNode())) {
              textNodes.push(tn);
            }

            const texts = textNodes
              .map((n) => n.textContent.trim())
              .filter(Boolean);
            if (texts.length > 0) {
              // Translate current page text from currentLanguage back to English
              const translated = await translationService.translateBatch(
                texts,
                "en",
                currentLanguage || "es"
              );

              translated.forEach((tText, idx) => {
                const node = textNodes[idx];
                if (node && tText) {
                  // Replace the whole text node content with the translated text
                  node.textContent = tText;
                }
              });
            }
          } catch (err) {
            console.warn("Fallback restore via batch translation failed:", err);
            // If the restore via the translation API fails, perform a hard
            // reload to ensure the app returns to its original English state.
            try {
              sessionStorage.setItem("restoredByReload", "true");
            } catch (e) {}
            window.location.reload();
          }
        }

        setTranslationProgress("English restored!");
        setTimeout(() => setTranslationProgress(null), 1000);
      } catch (error) {
        console.warn("Error restoring original text:", error);
        setTranslationProgress("Restore failed");
        setTimeout(() => setTranslationProgress(null), 2000);
      } finally {
        stopTranslating();
      }
    })();
  };

  const translatePageContent = async (targetLang) => {
    // Abort early if the requested target language is no longer desired.
    // This prevents delayed timeouts or observers (scheduled on mount/navigation)
    // from re-applying a translation after the user has switched back to English
    // or changed their preference.
    if (
      !targetLang ||
      targetLang === "en" ||
      currentLanguageRef.current !== targetLang ||
      !hasUserTranslatedRef.current
    ) {
      // nothing to do
      return;
    }

    // If we are inside a short protection window (e.g., user just switched
    // back to English), abort to avoid races with delayed timers.
    const blockedUntil = translationBlockUntilRef.current || 0;
    if (Date.now() < blockedUntil) {
      console.info(
        `[Translation] Aborting translatePageContent to ${targetLang} due to block until ${blockedUntil}`
      );
      return;
    }

    // If a translation is already in progress, cancel it and proceed with
    // the new translation. This ensures navigation to new pages (like the
    // Mastermind/Rayman page) will be translated even if a prior translation
    // is still finishing.
    if (isTranslating) {
      translationSession.current += 1; // cancel older runs
      // Yield to allow the previous worker to observe the session bump and exit
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }

    const currentPath = window.location.pathname;
    const now = Date.now();
    const contentSignature = generateContentSignature();

    // Prevent redundant translations: check both path, time, and content
    if (
      lastTranslatedPath === currentPath &&
      translatedContentSignature === contentSignature &&
      now - lastTranslationTime < 1000
    ) {
      console.log(
        "Skipping redundant translation - same content for",
        currentPath
      );
      return;
    }

    startTranslating("Translating key sections...");

    // Give the browser a chance to paint the translating spinner before heavy work
    const session = ++translationSession.current;
    await new Promise((resolve) => requestAnimationFrame(resolve));

    // If the session changed while we yielded, abort early and clear state
    if (session !== translationSession.current) {
      stopTranslating();
      return;
    }
    setLastTranslationTime(now);
    setLastTranslatedPath(currentPath);
    setTranslatedContentSignature(contentSignature);

    try {
      let newOriginalTexts = new Map(originalTexts);

      // First, translate navbar, hero section, RayOne intro, and reviews
      const navbar = document.querySelector('nav, [role="navigation"], header');
      const hero =
        document.getElementById("hero") ||
        document.querySelector('[id*="hero"], .hero, [class*="hero"]');
      const rayoneIntro = Array.from(document.querySelectorAll("section")).find(
        (section) =>
          section.textContent &&
          section.textContent.includes("Be among the first entrepreneurs")
      );
      const reviews =
        document.getElementById("reviews-section") ||
        document.querySelector('[id*="reviews"], .reviews, [class*="reviews"]');

      if (navbar) {
        newOriginalTexts = await translateElement(
          navbar,
          targetLang,
          newOriginalTexts
        );
      }

      if (hero) {
        newOriginalTexts = await translateElement(
          hero,
          targetLang,
          newOriginalTexts
        );
      }

      if (rayoneIntro) {
        newOriginalTexts = await translateElement(
          rayoneIntro,
          targetLang,
          newOriginalTexts
        );
      }

      if (reviews) {
        newOriginalTexts = await translateElement(
          reviews,
          targetLang,
          newOriginalTexts
        );
      }

      setTranslationProgress("Translating remaining content...");

      // Then translate the rest of the page
      newOriginalTexts = await translateElement(
        document.body,
        targetLang,
        newOriginalTexts
      );

      setOriginalTexts(newOriginalTexts);
      setTranslationProgress("Translation complete!");

      // Clear progress after 2 seconds
      setTimeout(() => setTranslationProgress(null), 2000);
      return true;
    } catch (error) {
      console.warn("Translation error:", error);
      setTranslationProgress("Translation failed");
      setTimeout(() => setTranslationProgress(null), 3000);
      return false;
    } finally {
      stopTranslating();
    }
  };
  const t = async (text, targetLang = currentLanguage) => {
    if (targetLang === "en" || !text) return text;

    try {
      return await translationService.translateText(text, targetLang, "en");
    } catch (error) {
      console.warn("Translation failed for text:", text, error);
      return text;
    }
  };

  /**
   * Synchronous translation for common UI elements (uses cache)
   */
  const tSync = (text) => {
    if (currentLanguage === "en" || !text) return text;

    // Try to get from cache first
    const cacheKey = `${text}_en_${currentLanguage}`;
    if (translationService.translationCache.has(cacheKey)) {
      return translationService.translationCache.get(cacheKey);
    }

    // If not in cache, trigger async translation and return original for now
    translationService
      .translateText(text, currentLanguage, "en")
      .catch(console.warn);
    return text;
  };

  // Toggle/trigger a full page translation (user initiated)
  const translatePage = (targetLang) => {
    // Only allow English and Spanish
    const allowedLanguages = ["en", "es"];

    if (targetLang === currentLanguage) return;

    if (!allowedLanguages.includes(targetLang)) {
      console.warn(
        `Language ${targetLang} is not supported. Only English and Spanish are allowed.`
      );
      return;
    }

    // Immediately cancel any in-flight translations and update refs so
    // long-lived observers/listeners see the new language choice synchronously.
    // This prevents a race where observers (MutationObserver/route watchers)
    // still see the old Spanish state and re-trigger a translation after the
    // user switched back to English.
    translationSession.current += 1;
    currentLanguageRef.current = targetLang;
    hasUserTranslatedRef.current = targetLang !== "en";

    // Update React state (which also persists to localStorage via effects)
    // Persist preference immediately so a reload won't pick up stale values
    try {
      localStorage.setItem("preferredLanguage", targetLang);
      localStorage.setItem(
        "hasUserTranslated",
        (targetLang !== "en").toString()
      );
    } catch (err) {
      // ignore storage errors (e.g., private mode)
    }

    // Temporarily set UI refs/state to reflect the user's intent. For Spanish
    // we proceed to run the translation and only keep the non-English state if
    // translation succeeds; on failure we revert to English to avoid leaving
    // the UI in a half-translated/inconsistent state.
    setHasUserTranslated(targetLang !== "en");
    setCurrentLanguage(targetLang);

    // Force immediate translation by resetting debounce timers
    setLastTranslationTime(0);
    setLastTranslatedPath("");
    setTranslatedContentSignature("");

    // If switching back to English, block further automatic translations for a
    // short window to avoid races with scheduled timers or other tabs.
    if (targetLang === "en") {
      translationBlockUntilRef.current = Date.now() + 2500; // 2.5s
    }

    // Immediate translation without debouncing for user-initiated changes
    (async () => {
      if (targetLang === "en") {
        // Hard refresh to ensure complete restoration to English
        try {
          sessionStorage.setItem("restoredByReload", "true");
        } catch (e) {}
        window.location.reload();
        return;
      }

      // For non-English, attempt translation and revert on failure
      const ok = await translatePageContent(targetLang);
      if (!ok) {
        console.warn("Translation failed; reverting to English");
        // revert refs/state and localStorage
        translationSession.current += 1;
        currentLanguageRef.current = "en";
        hasUserTranslatedRef.current = false;
        try {
          localStorage.setItem("preferredLanguage", "en");
          localStorage.setItem("hasUserTranslated", "false");
        } catch (err) {}
        setHasUserTranslated(false);
        setCurrentLanguage("en");
        restoreOriginalText();
      }
    })();
  };

  const value = {
    currentLanguage,
    translatePage,
    t,
    tSync,
    isTranslated: currentLanguage !== "en",
    isTranslating,
    translationProgress,
    availableLanguages,
    languageNames: supportedLanguages,
    clearTranslationCache: () => translationService.clearCache(),
    getCacheSize: () => translationService.getCacheSize(),
    forceTranslation: () => {
      if (currentLanguage !== "en") {
        setLastTranslationTime(0);
        setLastTranslatedPath("");
        setTranslatedContentSignature("");
        translatePageContent(currentLanguage);
      }
    },
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
};
