import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, X } from "lucide-react";

import { useState } from "react";

import ComboBoxIndustry from "@/applicants/shared/ComboBox/ComboBoxIndustry";

import useMediaQuery from "@/hooks/use-media-query";

import { IHIringCompanyQueryParams } from "@/models/applicantModels/queryModels/IHiringCompanyQueryModel";
import { Spinner } from "@/components/ui/spinner";
import ComboBoxCountryCity from "@/applicants/shared/ComboBox/ComboBoxCountryCity";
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
  queryFilters: IHIringCompanyQueryParams;
  onChangeFilterInputs: (query: IHIringCompanyQueryParams) => void;
  onSearch: (query: IHIringCompanyQueryParams) => void;
  onClearFilter: () => void;
  isQueryLoading: boolean;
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

const SearchInput = ({
  categoryType,
  queryFilters,
  onChangeFilterInputs,
  onSearch,
  onClearFilter,
  isQueryLoading,
}: Props) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  // const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // const [filter, setFilter] = useState("");

  // Filter countries based on the input
  // const filteredCountries = countriesData.filter((country) =>
  //   country.name.toLowerCase().includes(filter.toLowerCase()),
  // );

  // const [selectedEmpType, setSelectedEmpType] = useState<
  //   { employmentTypeName: string }[]
  // >([]);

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

  const handleCountryCitySelect = ({
    countryName,
    cityName,
  }: {
    countryName: string;
    cityName: string;
  }) => {
    if (
      !queryFilters.countryCity.find(
        (countryCity) =>
          countryCity.country === countryName && countryCity.city === cityName,
      )
    ) {
      const filterCountryCity = queryFilters.countryCity.filter(
        (countryCity) =>
          cityName === ""
            ? countryCity.country !== countryName
            : countryCity.city !== "" || countryCity.country !== countryName,
      );
      onChangeFilterInputs({
        ...queryFilters,
        countryCity: [
          ...filterCountryCity,
          {
            city: cityName,
            country: countryName,
          },
        ],
        pageNumber: 1,
      });
    } else {
      onChangeFilterInputs({
        ...queryFilters,
        countryCity: queryFilters.countryCity.filter(
          (countryCity) =>
            countryCity.city !== cityName ||
            countryCity.country !== countryName,
        ),
      });
    }

    // setSelectedCity(null); // Reset city selection when country changes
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
    onSearch(queryFilters);
    console.log("Searching with criteria:", queryFilters);
    // Call API or filter results here
  };

  // const [isAdvanceSearchOpen, setIsAdvanceSearchOpen] = useState(false);
const { t} = useTranslation();
  return (
    <>
      {isDesktop ? (
        <div className="flex flex-col gap-y-2 border border-border rounded-md py-2 px-4">
          <div className="px-3">
            <div className={`flex justify-center items-start gap-x-4 `}>
              <div className="flex flex-col items-start gap-1">
                <Label
                  htmlFor="industry"
                  className="block text-muted-foreground text-sm font-medium"
                >
                  {t("jobOpenings.workLocation")}
                </Label>

                {/* <ComboBoxCountry */}
                {/*   value={undefined} */}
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
                      <div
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
                    {t("hiringCompanies.industry")}
                  </Label>

                  <ComboBoxIndustry
                    placeholderVal={`${t("hiringCompanies.industryExample")}`}
                    value={queryFilters.industry}
                    onSelectIndustry={(selectedIndustry) => {
                      if (selectedIndustry == queryFilters.industry) {
                        onChangeFilterInputs({
                          ...queryFilters,
                          industry: undefined,
                          pageNumber: 1,
                        });
                      } else {
                        onChangeFilterInputs({
                          ...queryFilters,
                          industry: selectedIndustry,
                          pageNumber: 1,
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
                      {t("hiringCompanies.companyName")}
                    </Label>
                    <Input
                      type="text"
                      placeholder={t("hiringCompanies.companyNameExample")}
                      className="w-[280px]"
                      value={queryFilters.companyName}
                      onChange={(e) =>
                        onChangeFilterInputs({
                          ...queryFilters,
                          companyName: e.target.value,
                          pageNumber: 1,
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key == "Enter") {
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
                      {/* {queryFilters.countryCity.length || */}
                      {/* queryFilters.industry != "" || */}
                      {/* queryFilters.companyName != "" ? ( */}
                      {/*   <Button variant={"outline"} onClick={onClearFilter}> */}
                      {/*     Clear <X /> */}
                      {/*   </Button> */}
                      {/* ) : null} */}

                      <Button
                        onClick={handleSearch}

                        // className="bg-search-btn-gradient border border-neutral-500 text-primary-foreground"
                      >
                        Search{" "}
                        <Spinner className="text-white" show={isQueryLoading} />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        // Mobile View
        <div className="flex w-full flex-col gap-y-2 px-3">
          <div className="flex justify-center items-end gap-x-2 w-full">
            <Input
              type="text"
              placeholder="(e.g) JK Network "
              className=""
              value={queryFilters.companyName}
              onChange={(e) =>
                onChangeFilterInputs({
                  ...queryFilters,
                  companyName: e.target.value,
                  pageNumber: 1,
                })
              }
              onKeyDown={(e) => {
                if (e.key == "Enter") {
                  handleSearch();
                }
              }}
            />

            <div className="flex justify-between gap-5">
              <div className="flex items-center gap-x-3">
                {queryFilters.countryCity.length ||
                queryFilters.industry != "" ||
                queryFilters.companyName != "" ? (
                  <Button variant={"outline"} onClick={onClearFilter}>
                    <X />
                  </Button>
                ) : null}

                <Button
                  onClick={handleSearch}

                  // className="bg-search-btn-gradient border border-neutral-500 text-primary-foreground"
                >
                  <Search />
                  <Spinner className="text-white" show={isQueryLoading} />
                </Button>
              </div>
            </div>
          </div>
          <div
            className={`grid grid-cols-2 md:flex md:justify-start items-end gap-x-4 `}
          >
            <div className="flex flex-col items-start gap-1">
              <Label
                htmlFor="industry"
                className="block text-muted-foreground text-sm font-medium"
              >
                Country
              </Label>

              {/* <ComboBoxCountry */}
              {/*   value={undefined} */}
              {/*   onSelectCountry={handleCountrySelect} */}
              {/*   selectedCountries={queryFilters.country.map((country) => { */}
              {/*     return { name: country }; */}
              {/*   })} */}
              {/* /> */}
              <ComboBoxCountryCity
                onSelectCountryCity={handleCountryCitySelect}
              />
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
                        pageNumber: 1,
                      });
                    } else {
                      onChangeFilterInputs({
                        ...queryFilters,
                        industry: selectedIndustry,
                        pageNumber: 1,
                      });
                    }
                  }}
                />
              </div>
            )}
          </div>

          {queryFilters.countryCity.length > 0 && (
            <div className="flex flex-col md:flex-row md:flex-wrap items-start gap-2">
              {queryFilters.countryCity.map((countryCity, index) => (
                <div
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
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/*  Display of Filtered items as badge */}
      {/* <div className="flex items-center"> */}
      {/* <h3 className="font-semibold">Categories: </h3> */}
      {/* Display selected country and city as badges */}
      {/* 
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
                        handleRemoveCountryFilter(countryAndCityFilter.country);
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
                                city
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
          </div> */}
    </>
  );
};

export default SearchInput;
