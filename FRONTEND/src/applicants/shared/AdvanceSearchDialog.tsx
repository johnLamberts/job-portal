import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import ComboBoxIndustry from "./ComboBox/ComboBoxIndustry";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ComboBoxLanguage from "./ComboBox/ComboBoxLanguage";
import ComboBoxPreferredEmploymentType from "./ComboBox/ComboBoxPreferredEmploymentType";
import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";
import { Filter, X } from "lucide-react";
import ComboBoxCountryCity from "./ComboBox/ComboBoxCountryCity";
import { DialogDescription } from "@radix-ui/react-dialog";
import ComboBoxWorkSetup from "./ComboBox/ComboboxWorkSetup";
import ComboBoxWorkSchedule from "./ComboBox/ComboboxWorkSchedule";
import { useQueryClient } from "@tanstack/react-query";
import JobSearchGuideline from "../pages/Jobs/components/JobSearchGuideline";
import useMediaQuery from "@/hooks/use-media-query";
import { useTranslation } from "@/provider/translation-provider";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  queryFilters: IJobQueryParams;
  onChangeFilterInputs: (updatedFilter: IJobQueryParams) => void;
  onApplyFilter: () => void;
};

const AdvanceSearchDialog = ({
  isOpen,
  onOpenChange,
  queryFilters,
  onChangeFilterInputs,
  onApplyFilter,
  // onClearFilter,
}: Props) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const queryClient = useQueryClient();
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
      onChangeFilterInputs({
        ...queryFilters,
        countryCity: [
          ...queryFilters.countryCity,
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
            countryCity.city !== selectedCountryCity.cityName &&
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

  const handleSelectEmpType = (selectedEmploymentTypeName: string) => {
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

  const handleApplyFilters = () => {
    if (isOpen) {
      onOpenChange(false);
      onApplyFilter();
    }
  };

  const handleClearFilters = async () => {
    await onChangeFilterInputs({
      countryCity: [],
      monthlySalaryRangeCurrency: undefined,
      monthlySalaryRangeFrom: undefined,
      monthlySalaryRangeTo: undefined,
      jobName: "",
      keyword: "",
      workSchedule: "",
      workSetup: "",
      languages: [],
      employmentType: [],
      industry: "",
      pageNumber: queryFilters.pageNumber,
      pageSize: queryFilters.pageSize,
      sortBy: queryFilters.sortBy,
      sortOrder: queryFilters.sortOrder,
    });
    await queryClient.invalidateQueries({
      queryKey: ["jobs"],
    });
    onOpenChange(false);
  };

  const { t} = useTranslation();
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(val) => {
        // if (val) handleClearFilters();

        onOpenChange(val);
      }}
    >
      {isDesktop && (
        <DialogTrigger asChild>
          <Button variant="outline">
            {t("jobOpenings.advancedSearch")} <Filter />
          </Button>
        </DialogTrigger>
      )}
      <DialogContent
        tabIndex={undefined}
        onFocus={(e) => e.preventDefault()}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
        }}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onFocusCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className="pr-3 md:pr-6 p-4 md:p-6 rounded-md max-w-[95vw] w-full sm:max-w-sm md:max-w-[1000px] max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="text-lg md:text-xl flex gap-2">
            <p>Search Jobs</p>
            <JobSearchGuideline />
          </DialogTitle>
        </DialogHeader>
        <DialogDescription>
          <span className="text-start text-base md:text-lg font-semibold mb-2">
            {t("jobOpenings.advancedSearch")}
          </span>
        </DialogDescription>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12">
          <div className="flex flex-col gap-y-3 w-full">
            <div className="flex flex-col gap-y-4 md:gap-y-6 ">
              <div className="flex flex-col gap-y-1">
                <Label className="text-muted-foreground">{t("jobOpenings.searchKeyword")}</Label>
                <Input
                  value={queryFilters.keyword}
                  onChange={(e) =>
                    onChangeFilterInputs({
                      ...queryFilters,
                      keyword: e.target.value,
                    })
                  }
                  type="text"
                  placeholder="(e.g) Job details, Company details"
                />
              </div>

              <div className="flex flex-col gap-y-1">
                <Label className="text-muted-foreground">{t("jobOpenings.jobTitle")}</Label>
                <Input
                  value={queryFilters.jobName}
                  onChange={(e) =>
                    onChangeFilterInputs({
                      ...queryFilters,
                      jobName: e.target.value,
                    })
                  }
                  type="text"
                  placeholder="(e.g) Software Engineer"
                />
              </div>

              <div className="flex flex-col gap-y-1">
                <Label className="text-muted-foreground">{t("jobOpenings.industry")}</Label>
                <ComboBoxIndustry
                  placeholderVal={"(e.g) Information Technology"}
                  value={queryFilters.industry}
                  onSelectIndustry={(selectedIndustry) => {
                    onChangeFilterInputs({
                      ...queryFilters,
                      industry: selectedIndustry,
                    });
                  }}
                />
              </div>

              <div className="flex flex-col gap-y-1">
                <Label className="text-muted-foreground">{t("jobOpenings.employmentType")}</Label>
                <ComboBoxPreferredEmploymentType
                  onSelectPrefEmpType={(_, empTypeName) => {
                    handleSelectEmpType(empTypeName);
                  }}
                  selectedPrefEmpType={queryFilters.employmentType.map(
                    (empType) => {
                      return { employmentTypeName: empType };
                    },
                  )}
                />

                {queryFilters.employmentType.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {queryFilters.employmentType.map((empType, index) => (
                      <div
                        key={empType}
                        className="flex justify-between px-2  items-center border border-border rounded-full"
                      >
                        <p className="text-wrap text-sm mr-4">{empType}</p>
                        <X
                          className="cursor-pointer w-4"
                          onClick={() => handleSelectEmpType(empType)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-y-1">
                <Label className="text-muted-foreground">{t("jobOpenings.workSetup")}</Label>
                <ComboBoxWorkSetup
                  onSelectWorkSetup={(val) => {
                    onChangeFilterInputs({
                      ...queryFilters,
                      workSetup: val,
                    });
                  }}
                  value={queryFilters.workSetup}
                  placeholderVal="Select Work Set-up"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full">
            <div className="flex flex-col gap-y-4 md:gap-y-6">
              <div className="flex flex-col gap-y-1">
                <Label className="text-muted-foreground">{t("jobOpenings.country")}</Label>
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

              <div className="flex flex-col gap-y-1">
                <Label className="text-muted-foreground">{t("jobOpenings.language")}</Label>
                <ComboBoxLanguage
                  value={undefined}
                  onSelectItem={handleLanguageSelect}
                  selectedLanguages={queryFilters.languages.map((lang) => {
                    return { languageName: lang };
                  })}
                />

                {queryFilters.languages.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {queryFilters.languages.map((language, index) => (
                      <div
                        key={language}
                        className="flex justify-between px-2  items-center border border-border rounded-full"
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

              <div className="flex flex-col gap-y-1">
                <Label className="text-muted-foreground">{t("jobOpenings.workSchedule")}</Label>
                <ComboBoxWorkSchedule
                  placeholderVal={"Select Work Schedule"}
                  value={queryFilters.workSchedule}
                  onSelectWorkSchedule={(val) => {
                    onChangeFilterInputs({
                      ...queryFilters,
                      workSchedule: val,
                    });
                  }}
                />
              </div>

              <div className="flex flex-col gap-y-1">
                <Label className="text-muted-foreground font-semibold">
                  {t("jobOpenings.expectedSalary")}
                </Label>

                <div className="grid grid-cols-2 gap-x-3">
                  <div className="flex flex-col">
                    {/* <Label className="text-muted-foreground">From</Label> */}
                    <Input
                      type="number"
                      placeholder="From"
                      value={queryFilters.monthlySalaryRangeFrom}
                      onChange={(e) =>
                        onChangeFilterInputs({
                          ...queryFilters,
                          monthlySalaryRangeFrom: Number(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div className="flex flex-col gap-y-1">
                    {/* <Label className="text-muted-foreground">To</Label> */}
                    <Input
                      type="number"
                      placeholder="To"
                      value={queryFilters.monthlySalaryRangeTo}
                      onChange={(e) =>
                        onChangeFilterInputs({
                          ...queryFilters,
                          monthlySalaryRangeTo: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter className="flex-row justify-center gap-x-3 mt-4">
          <Button variant="outline" onClick={handleClearFilters} className="flex-1 sm:flex-none">
            {t("jobOpenings.clearAllFilters")}
          </Button>
          <Button onClick={handleApplyFilters} className="flex-1 sm:flex-none">{t("jobOpenings.applyFilters")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AdvanceSearchDialog;
