import React, { useState, useCallback, ReactNode } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ChevronDown, Languages } from 'lucide-react';
import US from 'country-flag-icons/react/3x2/US';
import KR from 'country-flag-icons/react/3x2/KR';
import CN from 'country-flag-icons/react/3x2/CN';
import JP from 'country-flag-icons/react/3x2/JP';
import { useTranslation } from '@/provider/translation-provider';
import { Language } from '@/locales/translation';

const LANGUAGES = [
  { value: "en", text: "English", icon: US },
  { value: "ko", text: "Korean", icon: KR },
  { value: "zh", text: "Chinese", icon: CN },
  { value: "ja", text: "Japanese", icon: JP },
] as const;

export const LanguageSwitcher: React.FC = () => {
  const { language, changeLanguage } = useTranslation();

  const [currentLang, setCurrentLang] = useState<ReactNode>(() => {
    const lang = LANGUAGES.find(l => l.value === language);
    return lang ? <lang.icon className="w-4 h-4" /> : <Languages className="w-4 h-4" />;
  });

  const handleLanguageChange = useCallback((selectedLanguage: typeof LANGUAGES[number]) => {
    changeLanguage(selectedLanguage.value as Language);
    setCurrentLang(<selectedLanguage.icon className="w-4 h-4" />);
  }, [changeLanguage]);

  return (
    <div className="flex items-center gap-x-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline" className="rounded-full">
            {currentLang}
            <ChevronDown className="ml-1 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={language}>
            {LANGUAGES.map((lang) => (
              <DropdownMenuRadioItem
                key={lang.value}
                value={lang.value}
                onClick={() => handleLanguageChange(lang)}
              >
                <div className="flex gap-2 items-center">
                  <lang.icon className="w-4 h-4" />
                  {lang.text}
                </div>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default LanguageSwitcher;
