import { ChevronsUpDown } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { LanguageCertificate } from "@/models/masterModels/languageCertificateMaster";
import { applicantApi } from "@/services/axiosInstance";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { CommandGroup } from "cmdk";
import { FaLanguage } from "react-icons/fa";
import { PiCertificateDuotone } from "react-icons/pi";
import { useSpring, animated } from "@react-spring/web";

type Props = {
  mainLangCertIdValue: number | null | undefined;
  subLangCertIdValue: number | null | undefined;
  onSelectValue: (mainLangCertId: number, subLangCertId: number | null) => void;
};

const ComboBoxLanguageCertificate = ({
  mainLangCertIdValue,
  subLangCertIdValue,
  onSelectValue,
}: Props) => {
  const [popoverIsOpen, setPopoverIsOpen] = useState<boolean>(false);
  const [searchVal, setSearchVal] = useState<string>("");
  const [hoverProps, hoverPropsApi] = useSpring(() => ({
    opacity: 1,
    transform: "translateX(0)",
  }));
  const [currentHoveredId, setCurrentHoveredId] = useState<
    number | undefined
  >();
  const [filteredMainCategories, setFilteredMainCategories] = useState<
    LanguageCertificate[]
  >([]);

  const { data: languageCerts, isLoading } = useQuery({
    queryKey: ["langaugeCerts"],
    queryFn: async (): Promise<LanguageCertificate[]> => {
      const response = await applicantApi.get<LanguageCertificate[]>(
        "/api/masters/language-certs",
      );

      return response.data;
    },
    staleTime: Infinity,
  });

  useEffect(() => {
    if (languageCerts) {
      setFilteredMainCategories(languageCerts);
    }
  }, [languageCerts]);

  if (isLoading) {
    return (
      <Button variant="outline" className="flex justify-between">
        Loading certificates...
        <ChevronsUpDown />
      </Button>
    );
  }

  const AnimatedCommandItem = animated(CommandItem);

  return (
    <Popover open={popoverIsOpen} onOpenChange={setPopoverIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex justify-between">
          {mainLangCertIdValue && languageCerts
            ? (() => {
                if (!subLangCertIdValue) {
                  const mainCert = languageCerts.find(
                    (langCert) => langCert?.id === mainLangCertIdValue,
                  );

                  if (mainCert) {
                    return mainCert.mainLanguageCertCategoryName; // Return main language certificate name
                  }
                } else {
                  const subCert = languageCerts
                    .flatMap((langCert) => langCert.subLanguageCertCategories)
                    .find((sub) => sub?.id === subLangCertIdValue);

                  if (subCert) {
                    return subCert.name; // Return sub-language certificate name
                  }
                }
                return "Select certificate...";
              })()
            : "Select certificate..."}

          <ChevronsUpDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-fit py-0 px-2 text-sm">
        {/* <DropdownMenuLabel>Certificates</DropdownMenuLabel> */}
        {/* <Input */}
        {/*   placeholder="Filter Certificate..." */}
        {/*   onChange={(e) => { */}
        {/*     const searchValue = e.target.value.toLowerCase(); */}
        {/*     setFilteredMainCategories( */}
        {/*       languageCerts != undefined */}
        {/*         ? languageCerts.filter((langCert) => { */}
        {/*             return ( */}
        {/*               langCert.mainLanguageCertCategoryName.includes( */}
        {/*                 searchValue.toLowerCase(), */}
        {/*               ) || isInSubCategories(langCert, searchValue) */}
        {/*             ); */}
        {/*           }) */}
        {/*         : [], */}
        {/*     ); */}
        {/*   }} */}
        {/* /> */}
        <Command
          shouldFilter={
            filteredMainCategories.filter((categ) => {
              if (searchVal === "") return true;
              return categ.mainLanguageCertCategoryName
                .toLowerCase()
                .includes(searchVal.toLowerCase());
            }).length > 0
              ? false
              : true
          }
        >
          <CommandInput
            value={searchVal}
            onValueChange={(val) => {
              // setMainCategSearch(val);
              setSearchVal(val);
            }}
            placeholder="Search language certificate..."
            className="h-9"
          />
          <CommandList>
            <CommandEmpty>No certificate found...</CommandEmpty>
            {filteredMainCategories
              .filter((categ) => {
                if (
                  searchVal === "" ||
                  filteredMainCategories.filter((categ) => {
                    if (searchVal === "") return true;
                    return categ.mainLanguageCertCategoryName
                      .toLowerCase()
                      .includes(searchVal.toLowerCase());
                  }).length === 0
                )
                  return true;
                return categ.mainLanguageCertCategoryName
                  .toLowerCase()
                  .includes(searchVal.toLowerCase());
              })
              .map((mainCategory) => {
                return (
                  <CommandGroup
                    onMouseEnter={() => {
                      // console.log("hello from hover");
                      if (searchVal !== "") return;
                      setCurrentHoveredId(mainCategory.id);
                      hoverPropsApi.start({
                        from: { opacity: 0, transform: "translateX(20%)" },
                        to: { opacity: 1, transform: "translateX(0)" },
                      });
                    }}
                    onMouseLeave={() => {
                      // console.log("hello from hover leave");
                      if (searchVal !== "") return;
                      setCurrentHoveredId(mainCategory.id);
                      hoverPropsApi.start({
                        from: { opacity: 1 },
                        to: { opacity: 0 },
                      });
                      setCurrentHoveredId(undefined);
                    }}
                    key={mainCategory.id}
                    className="font-semibold text-muted-foreground"
                    heading={
                      <div className="flex gap-2 items-center">
                        <FaLanguage size={20} className="text-green-800" />
                        {mainCategory.mainLanguageCertCategoryName}
                      </div>
                    }
                  >
                    {(currentHoveredId === mainCategory.id ||
                      searchVal !== "") &&
                    mainCategory.subLanguageCertCategories.length ? (
                      <Fragment>
                        {mainCategory.subLanguageCertCategories.map(
                          (subCategory) => (
                            <AnimatedCommandItem
                              className="pl-4 font-normal hover:cursor-pointer"
                              style={hoverProps}
                              value={subCategory.name}
                              key={subCategory.id}
                              onSelect={() => {
                                onSelectValue(
                                  subCategory.mainLanguageCertCategoryId,
                                  subCategory.id,
                                );
                                setPopoverIsOpen(false);
                              }}
                            >
                              <PiCertificateDuotone
                                className="text-green-800"
                                size={20}
                              />
                              {subCategory.name}
                            </AnimatedCommandItem>
                          ),
                        )}
                      </Fragment>
                    ) : (
                      <CommandItem />
                    )}
                  </CommandGroup>
                );
              })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboBoxLanguageCertificate;
