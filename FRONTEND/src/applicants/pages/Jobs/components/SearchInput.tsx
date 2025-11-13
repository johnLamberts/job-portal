import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchIcon, SlidersHorizontal, X } from "lucide-react";

import { useState } from "react";
import ComboBoxLanguage from "@/applicants/shared/ComboBox/ComboBoxLanguage";

import AdvanceSearchDialog from "@/applicants/shared/AdvanceSearchDialog";

import useMediaQuery from "@/hooks/use-media-query";

import ComboBoxPreferredEmploymentType from "@/applicants/shared/ComboBox/ComboBoxPreferredEmploymentType";

import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";
import { Spinner } from "@/components/ui/spinner";
import ComboBoxCountryCity from "@/applicants/shared/ComboBox/ComboBoxCountryCity";
import { Badge } from "@/components/ui/badge";
import ComboBoxWorkSetup from "@/applicants/shared/ComboBox/ComboboxWorkSetup";
import JobSearchGuideline from "./JobSearchGuideline";
import { useTranslation } from "@/provider/translation-provider";

// interface SearchCriteria {
//   country?: string;
//   companyName?: string;
//   industry?: string;
//   language?: string;
//   jobType?: string;
//   jobTitle?: string;
// }

type Props = {
  categoryType: "jobs" | "companies" | "all";
  queryFilters: IJobQueryParams;
  onChangeFilterInputs: (query: IJobQueryParams) => void;
  isQueryLoading: boolean;
  onSearch: (query: IJobQueryParams) => void;
  onClearFilter: () => void;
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

// const employmentTypes = [
//   { label: "Permanent Full-time", value: "permanent-full-time" },
//   { label: "Part-time", value: "part-time" },
//   { label: "Freelance", value: "freelance" },
//   { label: "Project Based", value: "project-based" },
//   { label: "Internship", value: "internship" },
// ];
//
const SearchInput = ({
  categoryType,
  queryFilters,
  onChangeFilterInputs,
  onSearch,
  isQueryLoading,
  onClearFilter,
}: Props) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const handleCountryCitySelect = (selectedCountryCity: {
    countryName: string;
    cityName: string;
  }) => {
    if (
      !queryFilters.countryCity.find(
        (countryCity) =>
          countryCity.country === selectedCountryCity.countryName &&
          countryCity.city === selectedCountryCity.cityName,
      )
    ) {
      const filterCountryCity = queryFilters.countryCity.filter(
        (countryCity) =>
          selectedCountryCity.cityName === ""
            ? countryCity.country !== selectedCountryCity.countryName
            : countryCity.city !== "" ||
              countryCity.country !== selectedCountryCity.countryName,
      );
      onChangeFilterInputs({
        ...queryFilters,
        countryCity: [
          ...filterCountryCity,
          {
            city: selectedCountryCity.cityName,
            country: selectedCountryCity.countryName,
          },
        ],
        pageNumber: 1,
      });
    } else {
      onChangeFilterInputs({
        ...queryFilters,
        countryCity: queryFilters.countryCity.filter(
          (countryCity) =>
            countryCity.city !== selectedCountryCity.cityName ||
            countryCity.country !== selectedCountryCity.countryName,
        ),
      });
    }
  };

  const handleLanguageSelect = (selectedLanguage: string) => {
    if (!queryFilters.languages.find((lang) => lang == selectedLanguage)) {
      onChangeFilterInputs({
        ...queryFilters,
        languages: [...queryFilters.languages, selectedLanguage],
        pageNumber: 1,
      });
    } else {
      onChangeFilterInputs({
        ...queryFilters,
        languages: queryFilters.languages.filter(
          (lang) => lang != selectedLanguage,
        ),
      });
    }
  };

  const handleWorkSetup = (selectedWorkSetup: string) => {
    onChangeFilterInputs({
      ...queryFilters,
      workSetup: selectedWorkSetup,
    });
  };

  const handleSelectEmpType = (
    // selectedEmploymentTypeId: number,
    selectedEmploymentTypeName: string,
  ) => {
    if (
      !queryFilters.employmentType.find(
        (empType) => empType == selectedEmploymentTypeName,
      )
    ) {
      onChangeFilterInputs({
        ...queryFilters,
        employmentType: [
          ...queryFilters.employmentType,
          selectedEmploymentTypeName,
        ],
      });
    } else {
      onChangeFilterInputs({
        ...queryFilters,
        employmentType: queryFilters.employmentType.filter(
          (empType) => empType != selectedEmploymentTypeName,
        ),
      });
    }
  };

  // const handleCitySelect = (country: string, city: string) => {
  //   // setSelectedCity(city);
  //   // setSelectedCity([...city, city]);
  //   if (
  //     countryAndCityFilters.find(
  //       (countryAndCityFilter) => countryAndCityFilter.country == country,
  //     ) == undefined
  //   ) {
  //     setCountryAndCityFilters([
  //       ...countryAndCityFilters,
  //       { country: country, cities: [city] },
  //     ]);
  //   } else {
  //     setCountryAndCityFilters(
  //       countryAndCityFilters.map((countryAndCityFilter) => {
  //         return countryAndCityFilter.country === country
  //           ? {
  //               ...countryAndCityFilter,
  //               cities: !countryAndCityFilter.cities.includes(city)
  //                 ? [...countryAndCityFilter.cities, city]
  //                 : countryAndCityFilter.cities,
  //             }
  //           : countryAndCityFilter;
  //       }),
  //     );
  //   }
  // };

  // const handleRemoveCityFilter = (
  //   countryToFilter: string,
  //   cityToRemove: string,
  // ) => {
  //   setCountryAndCityFilters(
  //     countryAndCityFilters.map((countryAndCityFilter) =>
  //       countryAndCityFilter.country == countryToFilter
  //         ? {
  //             ...countryAndCityFilter,
  //             cities: countryAndCityFilter.cities.filter(
  //               (city) => city != cityToRemove,
  //             ),
  //           }
  //         : countryAndCityFilter,
  //     ),
  //   );
  // };

  // const handleRemoveCountryFilter = (countryToRemove: string) => {
  //   setCountryAndCityFilters(
  //     countryAndCityFilters.filter(
  //       (countryAndCityFilter) =>
  //         countryAndCityFilter.country != countryToRemove,
  //     ),
  //   );
  // };

  // const handleRemoveCityFilter1 = (
  //   countryToFilter: string,
  //   cityToRemove: string,
  // ) => {
  //   setCountryAndCityFilters(
  //     countryAndCityFilters.map((countryAndCityFilter) => {
  //       if (countryAndCityFilter.country == countryToFilter) {
  //         return {
  //           ...countryAndCityFilter,
  //           cities: countryAndCityFilter.cities.filter(
  //             (city) => city != cityToRemove,
  //           ),
  //         };
  //       } else {
  //         return countryAndCityFilter;
  //       }
  //     }),
  //   );
  // };

  // const handleChange = (name: keyof SearchCriteria, value: string) => {
  //   // setSearchCriteria({
  //   //   ...searchCriteria,
  //   //   [name]: value,
  //   // });
  // };

  const handleSearch = () => {
    // onChangeFilterInputs({...queryFilters, pageNumber})
    onSearch({ ...queryFilters, pageNumber: 1 });
    console.log("Searching with criteria:", queryFilters);
    // Call API or filter results here
  };

  const [isAdvanceSearchOpen, setIsAdvanceSearchOpen] = useState(false);
  console.log("Search input filters: ", queryFilters);
  const { t } = useTranslation();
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
                  {t("jobOpenings.workLocation")}
                </Label>
                {/* <ComboBoxCountry */}
                {/*   onSelectCountry={handleCountrySelect} */}
                {/*   selectedCountries={queryFilters.country.map((country) => { */}
                {/*     return { name: country }; */}
                {/*   })} */}
                {/* /> */}
                <ComboBoxCountryCity
                  onSelectCountryCity={handleCountryCitySelect}
                />

                {queryFilters.countryCity.length > 0 && (
                  <div className="flex flex-col items-start gap-2">
                    {queryFilters.countryCity.map((countryCity, index) => (
                      <Badge
                        variant={"outline"}
                        key={index}
                        className="flex justify-between px-2  items-center border border-border rounded-full"
                      >
                        <p className="text-wrap text-sm mr-4">
                          {`${countryCity.city === "" ? "" : countryCity.city + ","} ${countryCity.country}`}
                        </p>
                        <X
                          className="cursor-pointer w-4"
                          onClick={() =>
                            handleCountryCitySelect({
                              cityName: countryCity.city,
                              countryName: countryCity.country,
                            })
                          }
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {categoryType === "jobs" && (
                <div className="flex flex-col gap-1">
                  <Label
                    htmlFor="country"
                    className="block text-muted-foreground text-sm font-medium"
                  >
                    Language
                  </Label>

                  <ComboBoxLanguage
                    selectedLanguages={queryFilters.languages.map(
                      (language) => {
                        return { languageName: language };
                      },
                    )}
                    onSelectItem={handleLanguageSelect}
                    value={undefined}
                  />

                  {queryFilters.languages.length != 0 && (
                    <div className="flex flex-col items-start gap-2">
                      {queryFilters.languages.map((language, index) => (
                        <div
                          key={language}
                          className="w-f flex justify-between px-2 items-center border border-border rounded-full"
                        >
                          <p className="text-wrap text-sm mr-4">{language}</p>
                          <X
                            className="cursor-pointer w-4"
                            onClick={() => handleLanguageSelect(language)}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {categoryType === "jobs" && (
                <div className="flex flex-col items-start gap-1">
                  {/* Job Type Dropdown */}
                  <Label
                    htmlFor="jobType"
                    className="block text-muted-foreground text-sm font-medium"
                  >
                    {t("jobOpenings.workSetup")}
                  </Label>
                  <ComboBoxWorkSetup
                    onSelectWorkSetup={handleWorkSetup}
                    placeholderVal={`Select ${t("jobOpenings.workSetup")}`}
                    value={queryFilters.workSetup}
                  />
                  {/* <ComboBoxPreferredEmploymentType */}
                  {/*   onSelectPrefEmpType={handleSelectEmpType} */}
                  {/*   selectedPrefEmpType={queryFilters.employmentType.map( */}
                  {/*     (empType) => { */}
                  {/*       return { employmentTypeName: empType }; */}
                  {/*     }, */}
                  {/*   )} */}
                  {/* /> */}

                  {/* {queryFilters.employmentType.length != 0 && ( */}
                  {/*   <div className="flex flex-col items-start gap-2"> */}
                  {/*     {queryFilters.employmentType.map((empType, index) => ( */}
                  {/*       <div */}
                  {/*         key={empType} */}
                  {/*         className="w-f flex justify-between px-2 items-center border border-border rounded-full" */}
                  {/*       > */}
                  {/*         <p className="text-wrap text-sm mr-4">{empType}</p> */}
                  {/*         <X */}
                  {/*           className="cursor-pointer w-4" */}
                  {/*           onClick={() => handleSelectEmpType(index, empType)} */}
                  {/*         /> */}
                  {/*       </div> */}
                  {/*     ))} */}
                  {/*   </div> */}
                  {/* )} */}
                </div>
              )}

              {categoryType === "jobs" && (
                <div className=" flex items-end gap-3">
                  {/* Job Title Filter */}
                  <div className="flex flex-col gap-1">
                    <Label
                      htmlFor="jobTitle"
                      className="block text-muted-foreground text-sm font-medium"
                    >
                      {t("jobOpenings.searchKeyword")}
                    </Label>
                    <Input
                      type="text"
                      placeholder={t("jobOpenings.searchKeyword")}
                      className="w-[220px]"
                      value={queryFilters.keyword}
                      searchinput
                      onChange={(e) => {
                        onChangeFilterInputs({
                          ...queryFilters,
                          keyword: e.target.value,
                        });
                      }}
                      onKeyDown={(e) => {
                        if (e.key == "Enter") {
                          onChangeFilterInputs({
                            ...queryFilters,
                            pageNumber: 1,
                          });
                          handleSearch();
                        }
                      }}
                    />
                  </div>

                  <div className="flex justify-between gap-5">
                    <div className="flex items-center gap-x-3">
                      <Button variant={"outline"} onClick={onClearFilter}>
                        Clear <X />
                      </Button>
                      <Button onClick={handleSearch}>
                        {t("jobOpenings.search")}
                        <Spinner className="text-white" show={isQueryLoading} />
                      </Button>
                      <JobSearchGuideline />
                    </div>
                    <AdvanceSearchDialog
                      isOpen={isAdvanceSearchOpen}
                      onOpenChange={setIsAdvanceSearchOpen}
                      queryFilters={queryFilters}
                      onChangeFilterInputs={onChangeFilterInputs}
                      onApplyFilter={handleSearch}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </>
    );
  }

  // Mobile View
  return (
    <>
      <section className="px-3 space-y-3 ">
        <div className=" flex  items-center gap-x-1">
          {/* Country Dropdown */}

          {/* Search Field */}

          <Input
            className="shadow-none focus:outline-none focus:ring-0 "
            placeholder="Search Job Title..."
            value={queryFilters.jobName}
            onChange={(e) => {
              onChangeFilterInputs({
                ...queryFilters,
                jobName: e.target.value,
              });
            }}
            onKeyDown={(e) => {
              if (e.key == "Enter") {
                onChangeFilterInputs({
                  ...queryFilters,
                  pageNumber: 1,
                });
                handleSearch();
              }
            }}
          />
          <Button disabled={isQueryLoading}>
            {!isQueryLoading ? (
              <SearchIcon />
            ) : (
              <Spinner className="text-white" show={isQueryLoading} />
            )}
          </Button>

          <div className="flex items-center gap-x-3">
            {queryFilters.countryCity.length ||
            queryFilters.languages.length ||
            queryFilters.employmentType.length ? (
              <Button size="icon" variant={"outline"} onClick={onClearFilter}>
                <X />
              </Button>
            ) : null}
          </div>

          <Button
            variant="outline"
            size={"sm"}
            onClick={() => setIsAdvanceSearchOpen(true)}
          >
            <SlidersHorizontal />
          </Button>
        </div>

        {/* Filters */}

        <div className="grid grid-cols-2  gap-2">
          <div className="flex flex-col items-start gap-1">
            <Label
              htmlFor="industry"
              className="block text-muted-foreground text-sm font-medium"
            >
              {t("jobOpenings.workLocation")}
            </Label>

            <ComboBoxCountryCity
              onSelectCountryCity={handleCountryCitySelect}
            />
            <div className="flex flex-wrap gap-2 items-center">
              {queryFilters.countryCity.map((countryCity, index) => (
                <div
                  key={index}
                  className="flex justify-between px-2  items-center border border-border rounded-full"
                >
                  <p className="text-wrap text-sm mr-4">
                    {countryCity.country}
                  </p>
                  <X
                    className="cursor-pointer w-4"
                    onClick={() =>
                      handleCountryCitySelect({
                        countryName: countryCity.country,
                        cityName: countryCity.city,
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          {categoryType === "jobs" && (
            <div className="flex flex-col gap-1">
              <Label
                htmlFor="country"
                className="block text-muted-foreground text-sm font-medium"
              >
                {t("jobOpenings.language")}
              </Label>

              <ComboBoxLanguage
                selectedLanguages={queryFilters.languages.map((language) => {
                  return { languageName: language };
                })}
                onSelectItem={handleLanguageSelect}
                value={undefined}
              />
              <div className="flex flex-wrap gap-2 items-center">
                {queryFilters.languages.map((language, index) => (
                  <div
                    key={language}
                    className="w-f flex justify-between px-2 items-center border border-border rounded-full"
                  >
                    <p className="text-wrap text-sm mr-4">{language}</p>
                    <X
                      className="cursor-pointer w-4"
                      onClick={() => handleLanguageSelect(language)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {categoryType === "jobs" && (
            <div className="flex flex-col items-start gap-1">
              {/* Job Type Dropdown */}
              <Label
                htmlFor="jobType"
                className="block text-muted-foreground text-sm font-medium"
              >
                {t("jobOpenings.workSetup")}
              </Label>

              <ComboBoxWorkSetup
                onSelectWorkSetup={handleWorkSetup}
                placeholderVal={isDesktop ? t("jobOpenings.workSetup") : "Set-up"}
                value={queryFilters.workSetup}
              />
            </div>
          )}
        </div>

        <AdvanceSearchDialog
          isOpen={isAdvanceSearchOpen}
          onOpenChange={setIsAdvanceSearchOpen}
          queryFilters={queryFilters}
          onChangeFilterInputs={onChangeFilterInputs}
          onApplyFilter={handleSearch}
        />
      </section>
    </>
  );
};

export default SearchInput;
