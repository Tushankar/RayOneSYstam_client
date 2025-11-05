import React from "react";
import { useTranslation } from "../contexts/TranslationContext.jsx";
import { useTranslatedText } from "../hooks/useTranslation.js";

/**
 * Example component showing how to use the translation system
 */
const TranslatedComponent = ({ text, children }) => {
  const { currentLanguage, tSync } = useTranslation();
  const { text: translatedText, isLoading } = useTranslatedText(text);

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <div className="mb-2">
        <strong>Current Language:</strong> {currentLanguage}
      </div>

      {/* Using sync translation (from cache) */}
      <div className="mb-2">
        <strong>Sync Translation:</strong> {tSync(text)}
      </div>

      {/* Using async translation hook */}
      <div className="mb-2">
        <strong>Async Translation:</strong>
        {isLoading ? (
          <span className="ml-2 text-gray-500">Translating...</span>
        ) : (
          <span className="ml-2">{translatedText}</span>
        )}
      </div>

      {/* Children will be automatically translated by the context */}
      <div className="mt-4 p-2 bg-white rounded">
        <strong>Auto-translated content:</strong>
        <div className="mt-2">{children}</div>
      </div>
    </div>
  );
};

/**
 * Demo page to show translation functionality
 */
const TranslationDemo = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8">
        Translation System Demo
      </h1>

      <TranslatedComponent text="Welcome to our website">
        <p>This is some content that will be automatically translated.</p>
        <p>
          You can switch languages using the translator in the top navigation.
        </p>
        <p>The translation happens in real-time using Google Translate API.</p>
      </TranslatedComponent>

      <TranslatedComponent text="Business Manual Generator">
        <h3 className="font-semibold">Key Features:</h3>
        <ul className="list-disc list-inside mt-2 space-y-1">
          <li>Get the System Manual</li>
          <li>Get Started with your vitamin store</li>
          <li>Learn More about the opportunity</li>
          <li>Contact Us for support</li>
        </ul>
      </TranslatedComponent>

      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">
          How to use translations in your components:
        </h3>
        <div className="space-y-2 text-sm">
          <p>
            <code className="bg-gray-200 px-1 rounded">useTranslation()</code> -
            Get translation context
          </p>
          <p>
            <code className="bg-gray-200 px-1 rounded">
              useTranslatedText(text)
            </code>{" "}
            - Translate specific text
          </p>
          <p>
            <code className="bg-gray-200 px-1 rounded">tSync(text)</code> - Get
            cached translation immediately
          </p>
          <p>
            <code className="bg-gray-200 px-1 rounded">t(text)</code> - Async
            translation (returns Promise)
          </p>
        </div>
      </div>
    </div>
  );
};

export default TranslationDemo;
