import { CheckIcon } from "@radix-ui/react-icons";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChevronsUpDown, ListFilter, PlusCircle } from "lucide-react";
import useMediaQuery from "@/hooks/use-media-query";
import { d_languages } from "@/applicants/data/data";
import { ButtonHTMLAttributes, LegacyRef, useState } from "react";
import { useTranslation } from "@/provider/translation-provider";

const languages = [
  {
    value: "1",
    label: "English",
  },
  {
    value: "2",
    label: "Spanish",
  },
  {
    value: "3",
    label: "Mandarin",
  },
  {
    value: "4",
    label: "Hindi",
  },
  {
    value: "5",
    label: "Arabic",
  },
  {
    value: "6",
    label: "French",
  },
  {
    value: "7",
    label: "German",
  },
  {
    value: "8",
    label: "Japanese",
  },
  {
    value: "9",
    label: "Korean",
  },
  {
    value: "10",
    label: "Portuguese",
  },
  {
    value: "11",
    label: "Russian",
  },
  {
    value: "12",
    label: "Italian",
  },
  {
    value: "13",
    label: "Dutch",
  },
  {
    value: "14",
    label: "Turkish",
  },
  {
    value: "15",
    label: "Polish",
  },
  {
    value: "16",
    label: "Swedish",
  },
  {
    value: "17",
    label: "Greek",
  },
  {
    value: "18",
    label: "Thai",
  },
  {
    value: "19",
    label: "Vietnamese",
  },
  {
    value: "20",
    label: "Bengali",
  },
];

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  // value: string | null | undefined;
  onSelectItem: (languageValue: string) => void;
  selectedLanguages?: { languageName: string }[];
  triggerRef?: LegacyRef<HTMLButtonElement>;

  // Partial
  excludeLanguages?: string[]; 

}

const ComboBoxLanguage = ({
  value = "",
  onSelectItem,
  selectedLanguages,
  triggerRef,
  ...props
}: Props) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [open, setOpen] = useState(false);
  const { t }  = useTranslation();
  if (isDesktop) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          {selectedLanguages == null ? (
            <Button
              {...props}
              ref={triggerRef}
              variant="outline"
              role="combobox"
              className={`w-full text-foreground justify-between border-input`}
            >
              {value
                ? d_languages.find((language) => language.name === value)?.name
                : "Select language..."}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          ) : (
            <Button
              {...props}
              variant="outline"
              role="combobox"
              className={`w-full text-foreground justify-between border-input`}
            >
              {t("jobOpenings.language")}
              <PlusCircle className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          )}
        </PopoverTrigger>
        <PopoverContent className=" p-0">
          <Command className="w-full" shouldFilter={true}>
            <CommandInput placeholder="Search language..." className="h-9" />
            <CommandList>
              <CommandEmpty>No language found.</CommandEmpty>
              <CommandGroup>
                {d_languages.map((language) => (
                  <CommandItem
                    key={language.name}
                    value={language.name}
                    onSelect={() => {
                      onSelectItem(language.name);
                      setOpen(false);
                    }}
                  >
                    {language.name}
                    <CheckIcon
                      className={`ml-auto h-4 w-4 ${
                        language.name === value ||
                        selectedLanguages?.some(
                          (selectedLang) =>
                            selectedLang.languageName == language.name,
                        )
                          ? "opacity-100"
                          : "opacity-0"
                      }`}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size={"sm"}
            role="combobox"
            className={`text-muted-foreground justify-between border-input`}
          >
            {value != "" ? value : "Language"}
            <ListFilter className="ml-2 h-4 w-4 shrink-0" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className=" p-0">
          <Command className="w-full">
            <CommandInput placeholder="Search country..." className="h-9" />
            <CommandList>
              <CommandEmpty>No language found.</CommandEmpty>
              <CommandGroup>
                {languages.map((language) => (
                  <CommandItem
                    key={language.value}
                    value={language.label}
                    onSelect={() => {
                      onSelectItem(language.label);
                      setOpen(false);
                    }}
                  >
                    {language.label}
                    <CheckIcon
                      className={`ml-auto h-4 w-4 ${
                        language.label === value ||
                        selectedLanguages?.some(
                          (selectedLang) =>
                            selectedLang.languageName == language.label,
                        )
                          ? "opacity-100"
                          : "opacity-0"
                      }`}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </>
  );
};

export default ComboBoxLanguage;
