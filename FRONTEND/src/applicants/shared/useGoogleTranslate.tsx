import { useEffect } from "react";

const googleTranslateElementInit = () => {
  new window.google.translate.TranslateElement(
    {
      autoDisplay: true,
      includedLanguages: "en,ko,ja,zh-CN,zh-TW",
    },
    "google_translate_element"
  );
};

const useGoogleTranslate = () => {
  useEffect(() => {
    // Check if the Google Translate script is already loaded
    if (!window.google || !window.google.translate) {
      var addScript = document.createElement("script");
      addScript.setAttribute(
        "src",
        "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
      );
      document.body.appendChild(addScript);
      window.googleTranslateElementInit = googleTranslateElementInit;
    } else {
      // If already loaded, just initialize
      googleTranslateElementInit();
    }
  }, []);

};

export default useGoogleTranslate;
