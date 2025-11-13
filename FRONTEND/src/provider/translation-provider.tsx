import translations from "@/locales";
import { Language } from "@/locales/types";
import { createContext, useContext, useEffect, useState } from "react";



interface TranslationContextProps {
  t: (key: string) => string;
  language: string;
  changeLanguage: (lang: string) => void;
}

const TranslationContext = createContext<TranslationContextProps | undefined>(undefined);


interface TranslationProviderProps {
  children?: React.ReactNode;
}


function TranslationProvider({ children }: TranslationProviderProps) {
 const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem("lang") as Language) || "en";
  });

  useEffect(() => {
    localStorage.setItem("lang", language);
  }, [language]);

  const t = (key: string): string => {
    const keys = key.split(".");
    let value: any = translations[language];

    for (const k of keys) {
      value = value?.[k];
      if (!value) break;
    }

    // fallback to English if missing
    if (!value) {
      let fallback: any = translations.en;
      for (const k of keys) {
        fallback = fallback?.[k];
        if (!fallback) break;
      }
      return fallback || key;
    }

    return value;
  };

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
  };


  return (
    <TranslationContext.Provider value={{ t, language, changeLanguage}}>
      {children}
    </TranslationContext.Provider>
  )
};

const useTranslation = () => {
  const context = useContext(TranslationContext);
  
  if(!context) throw new Error("useTranslation must be used within TranslationProvider");

  return context;
}


export { TranslationContext, TranslationProvider, useTranslation}
 

