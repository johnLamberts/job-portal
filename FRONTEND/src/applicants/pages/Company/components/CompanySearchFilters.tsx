import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Badge,
  CheckIcon,
  ChevronDown,
  ChevronsUpDown,
  Command,
  Filter,
  ListFilter,
  SearchIcon,
  X,
} from "lucide-react";

import { useState } from "react";
import ComboBoxLanguage from "@/applicants/shared/ComboBox/ComboBoxLanguage";

import AdvanceSearchDialog from "@/applicants/shared/AdvanceSearchDialog";

import ComboBoxIndustry from "@/applicants/shared/ComboBox/ComboBoxIndustry";
import useMediaQuery from "@/hooks/use-media-query";

import ComboBoxPreferredEmploymentType from "@/applicants/shared/ComboBox/ComboBoxPreferredEmploymentType";

import { IHIringCompanyQueryParams } from "@/models/applicantModels/queryModels/IHiringCompanyQueryModel";
import ComboBoxCountry from "@/applicants/shared/ComboBox/ComboBoxCountry";

type Props = {
  categoryType: "jobs" | "companies" | "all";
  queryFilters: IHIringCompanyQueryParams;
  onChangeFilterInputs: (query: IHIringCompanyQueryParams) => void;
  onSearch: (query: IHIringCompanyQueryParams) => void;
};

const SearchInput = ({
  categoryType,
  queryFilters,
  onChangeFilterInputs,
  onSearch,
}: Props) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [filter, setFilter] = useState("");

  const handleCountrySelect = (selectedCountry: string) => {
    // setSelectedCountry([...country, country]);
    if (!queryFilters.country.find((country) => country == selectedCountry)) {
      onChangeFilterInputs({
        ...queryFilters,
        country: [...queryFilters.country, selectedCountry],
      });
    } else {
      onChangeFilterInputs({
        ...queryFilters,
        country: queryFilters.country.filter(
          (country) => country != selectedCountry
        ),
      });
    }

    // setSelectedCity(null); // Reset city selection when country changes
  };

  const handleSearch = () => {
    onSearch(queryFilters);
    console.log("Searching with criteria:", queryFilters);
    // Call API or filter results here
  };

  const [isAdvanceSearchOpen, setIsAdvanceSearchOpen] = useState(false);

  if (isDesktop) {
    return (
      <>
        <div className="flex justify-center gap-y-2 border border-border rounded-md py-2 px-4 mb-3">
          <div className="flex justify-center items-end w-[95%]">
            <div className={`flex justify-center items-start gap-x-4 `}>
              <div className="flex flex-col items-start gap-1">
                <Label
                  htmlFor="industry"
                  className="block text-muted-foreground text-sm font-medium"
                >
                  Country
                </Label>

                <ComboBoxCountry
                  value={undefined}
                  onSelectCountry={handleCountrySelect}
                  selectedCountries={queryFilters.country.map((country) => {
                    return { name: country };
                  })}
                />

                {queryFilters.country.length > 0 && (
                  <div className="flex flex-col items-start gap-2">
                    {queryFilters.country.map((country) => (
                      <div
                        key={country}
                        className="flex justify-between px-2  items-center border border-border rounded-full"
                      >
                        <p className="text-wrap text-sm mr-4">{country}</p>
                        <X
                          className="cursor-pointer w-4"
                          onClick={() => handleCountrySelect(country)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="industry"
                  className="block text-muted-foreground text-sm font-medium"
                >
                  Industry
                </Label>

                <ComboBoxIndustry
                  placeholderVal={"(e.g) Finance"}
                  value={queryFilters.industry}
                  onSelectIndustry={(selectedIndustry) =>
                    onChangeFilterInputs({
                      ...queryFilters,
                      industry: selectedIndustry,
                    })
                  }
                />
              </div>

              <div className="flex items-end gap-x-2">
                {/* Job Title Filter */}
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor="jobTitle"
                    className="block text-muted-foreground text-sm font-medium"
                  >
                    Company Name
                  </Label>
                  <Input
                    type="text"
                    placeholder="(e.g) JK Network"
                    className="w-[280px]"
                    value={queryFilters.companyName}
                    onChange={(e) =>
                      onChangeFilterInputs({
                        ...queryFilters,
                        companyName: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="flex justify-between gap-5">
                  <Button
                    onClick={handleSearch}
                    // className="bg-search-btn-gradient border border-neutral-500 text-primary-foreground"
                  >
                    Search
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => setIsAdvanceSearchOpen(true)}
                  >
                    Advance Search <Filter />
                  </Button>
                </div>
              </div>
            </div>

            <AdvanceSearchDialog
              isOpen={isAdvanceSearchOpen}
              onOpenChange={setIsAdvanceSearchOpen}
            />
          </div>
        </div>
      </>
    );
  }

  // Mobile View
  return (
    <>
      <section className="space-y-3">
        <div className="border border-input rounded-lg py-2 flex items-center gap-x-1">
          {/* Country Dropdown */}
          <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
            <DropdownMenuTrigger asChild>
              <div className="flex justify-between items-center border-r border-border px-3">
                <p className="text-sm">Country</p>{" "}
                <ChevronDown className="w-6 h-6 ml-2 text-gray-400" />
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 ">
              <DropdownMenuLabel>
                <Input
                  placeholder="Find country"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {filteredCountries.map((country) => (
                  <DropdownMenuSub key={country.name}>
                    <DropdownMenuSubTrigger
                      onClick={() => handleCountrySelect(country.name)}
                    >
                      {country.name}
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent>
                        {country.cities.map((city) => (
                          <DropdownMenuItem
                            key={city}
                            onClick={() => handleCitySelect(city)}
                          >
                            {city}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Search Field */}
          <div className=" border-border relative w-full">
            <input
              className="w-[80%] shadow-none focus:outline-none focus:ring-0 "
              placeholder="Search Job..."
            />
            <SearchIcon className="text-gray-400 absolute top-0 right-[2px]" />
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-x-3">
          {/* Language Filters */}
          <ComboBoxLanguage
            value={undefined}
            onSelectItem={function (languageValue: string): void {
              throw new Error("Function not implemented.");
            }}
          />

          {/*  Employment Type Filter*/}
          <ComboBoxPreferredEmploymentType
            onSelectPrefEmpType={(
              employmentTypeId: number,
              employmentTypeName: string
            ) => {
              setSelectedEmpType([
                ...selectedEmpType,
                { employmentTypeName: employmentTypeName },
              ]);
            }}
            selectedPrefEmpType={selectedEmpType}
          />
        </div>
      </section>
    </>
  );
};

export default SearchInput;
