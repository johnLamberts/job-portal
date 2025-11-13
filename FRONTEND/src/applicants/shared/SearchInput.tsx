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
import { ChevronDown, SearchIcon, X } from "lucide-react";
import { useState } from "react";
import ComboBoxLanguage from "./ComboBox/ComboBoxLanguage";
import ComboBoxIndustry from "./ComboBox/ComboBoxIndustry";
import useMediaQuery from "@/hooks/use-media-query";

import ComboBoxPreferredEmploymentType from "./ComboBox/ComboBoxPreferredEmploymentType";
import { Separator } from "@/components/ui/separator";
import { IHIringCompanyQueryParams } from "@/models/applicantModels/queryModels/IHiringCompanyQueryModel";
import ComboBoxCountry from "./ComboBox/ComboBoxCountry";

interface SearchCriteria {
  country?: string;
  companyName?: string;
  industry?: string;
  language?: string;
  jobType?: string;
  jobTitle?: string;
}

type Props = {
  categoryType: "jobs" | "companies" | "all";
  queryFilters: IHIringCompanyQueryParams;
  onChangeFilterInputs: (query: IHIringCompanyQueryParams) => void;
  onSearch: (query: IHIringCompanyQueryParams) => void;
};

const countriesData = [
  { name: "Philippines", cities: ["Manila", "Cebu", "Davao"] },
  { name: "Japan", cities: ["Tokyo", "Osaka", "Kyoto"] },
  { name: "South Korea", cities: ["Seoul", "Busan", "Incheon"] },
  { name: "United States", cities: ["New York", "Los Angeles", "Chicago"] },
  { name: "Canada", cities: ["Toronto", "Vancouver", "Montreal"] },
  { name: "Germany", cities: ["Berlin", "Munich", "Frankfurt"] },
  { name: "France", cities: ["Paris", "Lyon", "Marseille"] },
  { name: "Australia", cities: ["Sydney", "Melbourne", "Brisbane"] },
  { name: "United Kingdom", cities: ["London", "Manchester", "Birmingham"] },
  { name: "India", cities: ["Mumbai", "Delhi", "Bangalore"] },
];

const employmentTypes = [
  { label: "Permanent Full-time", value: "permanent-full-time" },
  { label: "Part-time", value: "part-time" },
  { label: "Freelance", value: "freelance" },
  { label: "Project Based", value: "project-based" },
  { label: "Internship", value: "internship" },
];

const SearchInput = ({
  categoryType,
  queryFilters,
  onChangeFilterInputs,
  onSearch,
}: Props) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [filter, setFilter] = useState("");

  // Filter countries based on the input
  const filteredCountries = countriesData.filter((country) =>
    country.name.toLowerCase().includes(filter.toLowerCase()),
  );

  const [selectedEmpType, setSelectedEmpType] = useState<
    { employmentTypeName: string }[]
  >([]);

  const [countryAndCityFilters, setCountryAndCityFilters] = useState<
    { country: string; cities: string[] }[]
  >([]);

  // const handleCountrySelect = (country: string) => {
  //   // setSelectedCountry([...country, country]);

  //   if (
  //     countryAndCityFilters.find((filter) => filter.country === country) ==
  //     undefined
  //   ) {
  //     setCountryAndCityFilters([
  //       ...countryAndCityFilters,
  //       { country: country, cities: [] },
  //     ]);
  //   }

  //   // setSelectedCity(null); // Reset city selection when country changes
  // };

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
          (country) => country != selectedCountry,
        ),
      });
    }

    // setSelectedCity(null); // Reset city selection when country changes
  };

  const handleCitySelect = (country: string, city: string) => {
    // setSelectedCity(city);
    // setSelectedCity([...city, city]);
    if (
      countryAndCityFilters.find(
        (countryAndCityFilter) => countryAndCityFilter.country == country,
      ) == undefined
    ) {
      setCountryAndCityFilters([
        ...countryAndCityFilters,
        { country: country, cities: [city] },
      ]);
    } else {
      setCountryAndCityFilters(
        countryAndCityFilters.map((countryAndCityFilter) => {
          return countryAndCityFilter.country === country
            ? {
                ...countryAndCityFilter,
                cities: !countryAndCityFilter.cities.includes(city)
                  ? [...countryAndCityFilter.cities, city]
                  : countryAndCityFilter.cities,
              }
            : countryAndCityFilter;
        }),
      );
    }
  };

  const handleRemoveCityFilter = (
    countryToFilter: string,
    cityToRemove: string,
  ) => {
    setCountryAndCityFilters(
      countryAndCityFilters.map((countryAndCityFilter) =>
        countryAndCityFilter.country == countryToFilter
          ? {
              ...countryAndCityFilter,
              cities: countryAndCityFilter.cities.filter(
                (city) => city != cityToRemove,
              ),
            }
          : countryAndCityFilter,
      ),
    );
  };

  const handleRemoveCountryFilter = (countryToRemove: string) => {
    setCountryAndCityFilters(
      countryAndCityFilters.filter(
        (countryAndCityFilter) =>
          countryAndCityFilter.country != countryToRemove,
      ),
    );
  };

  const handleRemoveCityFilter1 = (
    countryToFilter: string,
    cityToRemove: string,
  ) => {
    setCountryAndCityFilters(
      countryAndCityFilters.map((countryAndCityFilter) => {
        if (countryAndCityFilter.country == countryToFilter) {
          return {
            ...countryAndCityFilter,
            cities: countryAndCityFilter.cities.filter(
              (city) => city != cityToRemove,
            ),
          };
        } else {
          return countryAndCityFilter;
        }
      }),
    );
  };

  const handleChange = (name: keyof SearchCriteria, value: string) => {
    // setSearchCriteria({
    //   ...searchCriteria,
    //   [name]: value,
    // });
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
        <div className="flex flex-col gap-y-2 border border-border rounded-md py-2 px-4">
          <div className="flex justify-center items-end">
            <div className={`flex justify-center items-start gap-x-4 `}>
              {/* Country Input */}
              {/* <div className="flex items-start gap-2">
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor="country"
                    className="block text-muted-foreground text-sm font-medium "
                  >
                    Country
                  </Label>

                  <DropdownMenu
                    open={isDropdownOpen}
                    onOpenChange={setIsDropdownOpen}
                  >
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex justify-between "
                      >
                        <p>Country</p> <ChevronDown className="ml-2" />
                      </Button>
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
                                    onClick={() =>
                                      handleCitySelect(country.name, city)
                                    }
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
                </div>
              </div> */}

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

              {categoryType === "companies" && (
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
                    onSelectIndustry={(selectedIndustry) => {
                      if (selectedIndustry == queryFilters.industry) {
                        onChangeFilterInputs({
                          ...queryFilters,
                          industry: undefined,
                        });
                      } else {
                        onChangeFilterInputs({
                          ...queryFilters,
                          industry: selectedIndustry,
                        });
                      }
                    }}
                  />
                </div>
              )}

              {categoryType === "companies" && (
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
                  </div>
                </div>
              )}
            </div>

            {/* <AdvanceSearchDialog
              isOpen={isAdvanceSearchOpen}
              onOpenChange={setIsAdvanceSearchOpen}
            /> */}
          </div>

          <Separator className="bg-border my-2" />

          {/*  Display of Filtered items as badge */}
          <div className="flex items-center">
            {/* <h3 className="font-semibold">Categories: </h3> */}
            {/* Display selected country and city as badges */}

            <div className="grid md:grid-cols gap-2">
              {countryAndCityFilters.map((countryAndCityFilter, index) => {
                return (
                  <div
                    key={index}
                    className="grid md:grid-cols-2 gap-x-2 items-start"
                  >
                    <div className="flex justify-between items-center px-2 py-1 text-sm rounded-full border border-border ">
                      {countryAndCityFilter.country}
                      <X
                        className="w-4 h-4 cursor-pointer"
                        onClick={() => {
                          handleRemoveCountryFilter(
                            countryAndCityFilter.country,
                          );
                        }}
                      />
                    </div>

                    <div className="flex flex-col flex-wrap gap-2">
                      {countryAndCityFilter.cities.map((city) => {
                        return (
                          <div className="flex justify-between items-center px-2 py-1 text-sm rounded-full border border-border ">
                            {city}

                            <X
                              className="w-4 h-4 cursor-pointer"
                              onClick={() => {
                                handleRemoveCityFilter(
                                  countryAndCityFilter.country,
                                  city,
                                );
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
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
              employmentTypeName: string,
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
