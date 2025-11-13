import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ComboBoxCountry from "@/applicants/shared/ComboBox/ComboBoxCountry";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ComboBoxLanguage from "@/applicants/shared/ComboBox/ComboBoxLanguage";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash } from "lucide-react";
import { useState } from "react";
import ComboBoxLicense from "@/applicants/shared/ComboBox/ComboBoxLicense";
import ComboBoxCertificate from "@/applicants/shared/ComboBox/ComboBoxCertificate";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { applicantApi } from "@/services/axiosInstance";
import { useQuery } from "@tanstack/react-query";
import ComboBoxLanguageCertificate from "@/applicants/shared/ComboBox/ComboBoxLanguageCertificate";

const certificateMainCategories: CertificateMainCategory[] = [
  { id: 1, name: "IET (International English Test)" },
  { id: 2, name: "JLPT (Japanese-Language Proficiency Test)" },
  { id: 3, name: "DELE (Diplomas of Spanish as a Foreign Language)" },
  { id: 4, name: "DALF/DELF (Diplomas in French Language Studies)" },
  { id: 5, name: "Goethe-Zertifikat (German Language Certificate)" },
  { id: 6, name: "HSK (Hanyu Shuiping Kaoshi - Chinese Proficiency Test)" },
  { id: 7, name: "TOPIK (Test of Proficiency in Korean)" },
  { id: 8, name: "TOEFL (Test of English as a Foreign Language)" },
  { id: 9, name: "IELTS (International English Language Testing System)" },
  { id: 10, name: "CILS (Certification of Italian as a Foreign Language)" },
  { id: 11, name: "LanguageCert (Multiple languages available)" }, // No subs
];

const certificateSubCategories: CertificateSubCategory[] = [
  { id: 1, mainCategoryId: 1, name: "CEFR levels (A1)" },
  { id: 2, mainCategoryId: 1, name: "CEFR levels (A2)" },
  { id: 3, mainCategoryId: 1, name: "CEFR levels (B1)" },
  { id: 4, mainCategoryId: 1, name: "CEFR levels (B2)" },
  { id: 5, mainCategoryId: 1, name: "CEFR levels (C1)" },
  { id: 6, mainCategoryId: 1, name: "CEFR levels (C2)" },

  { id: 7, mainCategoryId: 2, name: "N5" },
  { id: 8, mainCategoryId: 2, name: "N4" },
  { id: 9, mainCategoryId: 2, name: "N3" },
  { id: 10, mainCategoryId: 2, name: "N2" },
  { id: 11, mainCategoryId: 2, name: "N1" },

  { id: 12, mainCategoryId: 3, name: "A1" },
  { id: 13, mainCategoryId: 3, name: "A2" },
  { id: 14, mainCategoryId: 3, name: "B1" },
  { id: 15, mainCategoryId: 3, name: "B2" },
  { id: 16, mainCategoryId: 3, name: "C1" },
  { id: 17, mainCategoryId: 3, name: "C2" },

  { id: 18, mainCategoryId: 4, name: "A1" },
  { id: 19, mainCategoryId: 4, name: "A2" },
  { id: 20, mainCategoryId: 4, name: "B1" },
  { id: 21, mainCategoryId: 4, name: "B2" },
  { id: 22, mainCategoryId: 4, name: "C1" },
  { id: 23, mainCategoryId: 4, name: "C2" },

  { id: 24, mainCategoryId: 5, name: "A1" },
  { id: 25, mainCategoryId: 5, name: "A2" },
  { id: 26, mainCategoryId: 5, name: "B1" },
  { id: 27, mainCategoryId: 5, name: "B2" },
  { id: 28, mainCategoryId: 5, name: "C1" },
  { id: 29, mainCategoryId: 5, name: "C2" },

  { id: 30, mainCategoryId: 6, name: "HSK Level 1" },
  { id: 31, mainCategoryId: 6, name: "HSK Level 2" },
  { id: 32, mainCategoryId: 6, name: "HSK Level 3" },
  { id: 33, mainCategoryId: 6, name: "HSK Level 4" },
  { id: 34, mainCategoryId: 6, name: "HSK Level 5" },
  { id: 35, mainCategoryId: 6, name: "HSK Level 6" },

  { id: 36, mainCategoryId: 7, name: "TOPIK I (Level 1)" },
  { id: 37, mainCategoryId: 7, name: "TOPIK I (Level 2)" },
  { id: 38, mainCategoryId: 7, name: "TOPIK II (Level 3)" },
  { id: 39, mainCategoryId: 7, name: "TOPIK II (Level 4)" },
  { id: 40, mainCategoryId: 7, name: "TOPIK II (Level 5)" },
  { id: 41, mainCategoryId: 7, name: "TOPIK II (Level 6)" },

  { id: 42, mainCategoryId: 8, name: "TOEFL PBT" },
  { id: 43, mainCategoryId: 8, name: "TOEFL iBT" },

  { id: 44, mainCategoryId: 9, name: "Academic" },
  { id: 45, mainCategoryId: 9, name: "General Training" },

  { id: 46, mainCategoryId: 10, name: "A1" },
  { id: 47, mainCategoryId: 10, name: "A2" },
  { id: 48, mainCategoryId: 10, name: "B1" },
];

interface Currency {
  id: number;
  name: string;
  symbol: string;
  isoCode: string;
}

const mockCurrencies: Currency[] = [
  {
    id: 1,
    name: "US Dollar",
    symbol: "$",
    isoCode: "USD",
  },
  {
    id: 2,
    name: "Euro",
    symbol: "€",
    isoCode: "EUR",
  },
  {
    id: 3,
    name: "Japanese Yen",
    symbol: "¥",
    isoCode: "JPY",
  },
  {
    id: 4,
    name: "Philippine Peso",
    symbol: "₱",
    isoCode: "PHP",
  },
  {
    id: 5,
    name: "British Pound",
    symbol: "£",
    isoCode: "GBP",
  },
  {
    id: 6,
    name: "Indian Rupee",
    symbol: "₹",
    isoCode: "INR",
  },
  {
    id: 7,
    name: "Canadian Dollar",
    symbol: "$",
    isoCode: "CAD",
  },
  {
    id: 8,
    name: "Australian Dollar",
    symbol: "$",
    isoCode: "AUD",
  },
  {
    id: 9,
    name: "Chinese Yuan",
    symbol: "¥",
    isoCode: "CNY",
  },
  {
    id: 10,
    name: "South Korean Won",
    symbol: "₩",
    isoCode: "KRW",
  },
  {
    id: 11,
    name: "Swiss Franc",
    symbol: "CHF",
    isoCode: "CHF",
  },
  {
    id: 12,
    name: "New Zealand Dollar",
    symbol: "$",
    isoCode: "NZD",
  },
  {
    id: 13,
    name: "Singapore Dollar",
    symbol: "$",
    isoCode: "SGD",
  },
  {
    id: 14,
    name: "Thai Baht",
    symbol: "฿",
    isoCode: "THB",
  },
  {
    id: 15,
    name: "Hong Kong Dollar",
    symbol: "$",
    isoCode: "HKD",
  },
  {
    id: 16,
    name: "Malaysian Ringgit",
    symbol: "RM",
    isoCode: "MYR",
  },
  {
    id: 17,
    name: "Indonesian Rupiah",
    symbol: "Rp",
    isoCode: "IDR",
  },
  {
    id: 18,
    name: "Vietnamese Dong",
    symbol: "₫",
    isoCode: "VND",
  },
  {
    id: 19,
    name: "Brazilian Real",
    symbol: "R$",
    isoCode: "BRL",
  },
  {
    id: 20,
    name: "Mexican Peso",
    symbol: "$",
    isoCode: "MXN",
  },
];

interface CertificateMainCategory {
  id: number;
  name: string;
}

interface CertificateSubCategory {
  id: number;
  mainCategoryId: number;
  name: string;
}

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilters: any;
};
interface Filters {
  country: string;
  industry: string;
  license: number;
  otherlicense: string;
  skill: string;
  profCertificate: number;
  otherCertificate: string;
  prefJob: string;
  Gender: string;
  nationality: string;
  AgeFrom: number;
  AgeTo: number;
  MaritalStatus: string;
  CurrentLocation: string;
  City: string;
  ForeignCurrentAddress: string;
  LastLogin: string;
  languages: string[];
  MainCategory: string;
  MainLangCertificateId: number;
  SubLangCertificateId: number;
  Degree: string;
  Course: string;
  Major: string;
  University: string;
  JobExperience: string;
  EmploymentType: string;
  PrefLocation: string;
  CurrentCurrency: string;
  CurrentSalaryType: string;
  CurrentSalaryFrom: number;
  CurrentSalaryTo: number;
  ExpectedCurrency: string;
  ExpectedSalaryType: string;
  ExpectedSalaryFrom: number;
  ExpectedSalaryTo: number;
  AvailabilityToStart: string;
  FilterCondition: string; // added by mean
}

const ScoutAdvancedSearchDialog = ({
  isOpen,
  onOpenChange,
  onApplyFilters,
}: Props) => {
  const [filteredMainCategories, setFilteredMainCategories] = useState<
    CertificateMainCategory[]
  >(certificateMainCategories);
  //const [filters, setFilters] = useState({});
  const [filteredSubCategories, setFilteredSubCategories] =
    useState<CertificateSubCategory | null>(null);
  //const [certificate, setCertificate] = useState("");
  const [otherLicense, setOtherLicense] = useState(false);
  const [otherCertificate, setOtherCertificate] = useState(false);
  const hasSubCategories = (mainCategoryId: number) => {
    return certificateSubCategories.some(
      (subCategory) => subCategory.mainCategoryId === mainCategoryId
    );
  };

  const [filters, setFilters] = useState<Filters>({
    country: "",
    industry: "",
    license: 0,
    otherlicense: "",
    skill: "",
    profCertificate: 0,
    otherCertificate: "",
    prefJob: "",
    Gender: "",
    nationality: "",
    AgeFrom: 0,
    AgeTo: 0,
    CurrentLocation: "",
    City: "",
    ForeignCurrentAddress: "",
    LastLogin: "",
    languages: [],
    MainCategory: "",
    MainLangCertificateId: 0,
    SubLangCertificateId: 0,
    Degree: "",
    Course: "",
    Major: "",
    University: "",
    MaritalStatus: "",
    JobExperience: "",
    EmploymentType: "",
    PrefLocation: "",
    CurrentCurrency: "",
    CurrentSalaryType: "",
    CurrentSalaryFrom: 0,
    CurrentSalaryTo: 0,
    ExpectedCurrency: "",
    ExpectedSalaryType: "",
    ExpectedSalaryFrom: 0,
    ExpectedSalaryTo: 0,
    AvailabilityToStart: "",
    FilterCondition: "", // added by mean
  });
  // useEffect(() => {
  //   if (isOpen) {
  //     setFilters({
  //       country: "",
  //       industry: "",
  //       license: 0,
  //       skill: 0,
  //       profCertificate: 0,
  //       prefJob: "",
  //       gender: "",
  //       nationality: "",
  //       AgeFrom: 0,
  //       AgeTo: 0,
  //       CurrentLocation: "",
  //       LastLogin: "",
  //       languages: [],
  //       MainCategory: "",
  //       Certificate: "",
  //       Degree: "",
  //       Course: "",
  //       JobExperience: "",
  //       EmploymentType: "",
  //       PrefLocation: "",
  //       CurrentCurrency: "",
  //       CurrentSalaryType: "",
  //       CurrentSalaryFrom: 0,
  //       CurrentSalaryTo: 0,
  //       ExpectedCurrency: "",
  //       ExpectedSalaryType: "",
  //       ExpectedSalaryFrom: 0,
  //       ExpectedSalaryTo: 0,
  //     }); // Reset filters when the dialog opens
  //   }
  // }, [isOpen]);
  //Fetch educ attainment options
  const { data: educAttainmentOptions } = useQuery({
    queryFn: async () => {
      const response = await applicantApi.get<{ id: number; name: string }[]>(
        "/api/masters/education-attainments"
      );

      return response.data;
    },
    queryKey: ["educationAttainmentOptions"],
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });
  // const handleFilterChange = (key: string, value: any) => {
  //   setFilters((prevFilters) => ({
  //     ...prevFilters,
  //     [key]: value,
  //   }));
  // };
  const handleFilterChange = (key: string, value: any) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      [key]: Array.isArray(value)
        ? [...value]
        : typeof value === "object" && value !== null
        ? { ...value }
        : value,
    }));
  };
  const handleClose = (open: boolean) => {
    if (!open) {
      setFilters({
        country: "",
        industry: "",
        license: 0,
        otherlicense: "",
        skill: "",
        profCertificate: 0,
        otherCertificate: "",
        prefJob: "",
        Gender: "",
        nationality: "",
        AgeFrom: 0,
        AgeTo: 0,
        CurrentLocation: "",
        City: "",
        ForeignCurrentAddress: "",
        MaritalStatus: "",
        LastLogin: "",
        languages: [],
        MainCategory: "",
        MainLangCertificateId: 0,
        SubLangCertificateId: 0,
        Degree: "",
        Course: "",
        Major: "",
        University: "",
        JobExperience: "",
        EmploymentType: "",
        PrefLocation: "",
        CurrentCurrency: "",
        CurrentSalaryType: "",
        CurrentSalaryFrom: 0,
        CurrentSalaryTo: 0,
        ExpectedCurrency: "",
        ExpectedSalaryType: "",
        ExpectedSalaryFrom: 0,
        ExpectedSalaryTo: 0,
        AvailabilityToStart: "",
        FilterCondition: "", // added by mean
      });
    }
    onOpenChange(open);
  };
  const handleClearFilters = () => {
    setFilters({
      country: "",
      industry: "",
      license: 0,
      otherlicense: "",
      skill: "",
      profCertificate: 0,
      otherCertificate: "",
      prefJob: "",
      Gender: "",
      MaritalStatus: "",
      nationality: "",
      AgeFrom: 0,
      AgeTo: 0,
      CurrentLocation: "",
      City: "",
      ForeignCurrentAddress: "",
      LastLogin: "",
      languages: [],
      MainCategory: "",
      MainLangCertificateId: 0,
      SubLangCertificateId: 0,
      Degree: "",
      Course: "",
      Major: "",
      University: "",
      JobExperience: "",
      EmploymentType: "",
      PrefLocation: "",
      CurrentCurrency: "",
      CurrentSalaryType: "",
      CurrentSalaryFrom: 0,
      CurrentSalaryTo: 0,
      ExpectedCurrency: "",
      ExpectedSalaryType: "",
      ExpectedSalaryFrom: 0,
      ExpectedSalaryTo: 0,
      AvailabilityToStart: "",
      FilterCondition: "", // added by mean
    });
    document.querySelectorAll("input").forEach((input) => (input.value = ""));
    document
      .querySelectorAll("select")
      .forEach((select) => (select.value = ""));

    setOtherLicense(false);
    setOtherCertificate(false);
  };

  const handleSearch = () => {
    var count = 0;

    Object.entries(filters).some(([key, value]) => {
      if (
        value != "" &&
        key != "FilterCondition" &&
        key != "SubLangCertificateId"
      ) {
        count++;
      }
    });

    if (Object.values(filters).some((value) => value != "") && count > 0) {
      if (
        count == 1 ||
        filters.FilterCondition != "" ||
        (filters["AgeFrom"] && filters["AgeTo"] && count == 2) ||
        (filters["CurrentSalaryFrom"] &&
          filters["CurrentSalaryTo"] &&
          count == 2) ||
        (filters["ExpectedSalaryFrom"] &&
          filters["ExpectedSalaryTo"] &&
          count == 2)
      ) {
        if (filters["AgeTo"] && !filters["AgeFrom"]) {
          toast.error("Please input AgeFrom.");
        } else if (
          filters["AgeFrom"] &&
          filters["AgeTo"] &&
          filters["AgeFrom"] > filters["AgeTo"]
        ) {
          toast.error("AgeFrom must not be greater than AgeTo");
        } else if (
          filters["CurrentSalaryTo"] &&
          !filters["CurrentSalaryFrom"]
        ) {
          toast.error("Please input CurrentSalaryFrom.");
        } else if (
          filters["CurrentSalaryFrom"] &&
          filters["CurrentSalaryTo"] &&
          filters["CurrentSalaryFrom"] > filters["CurrentSalaryTo"]
        ) {
          toast.error(
            "CurrentSalaryFrom must not be greater than CurrentSalaryTo"
          );
        } else if (
          filters["ExpectedSalaryTo"] &&
          !filters["ExpectedSalaryFrom"]
        ) {
          toast.error("Please input ExpectedSalaryFrom.");
        } else if (
          filters["ExpectedSalaryFrom"] &&
          filters["ExpectedSalaryTo"] &&
          filters["ExpectedSalaryFrom"] > filters["ExpectedSalaryTo"]
        ) {
          toast.error(
            "ExpectedSalaryFrom must not be greater than ExpectedSalaryTo"
          );
        } else {
          const newFilters = {
            ...filters,
            AgeFrom: !filters.AgeFrom ? 0 : filters.AgeFrom,
            AgeTo: !filters.AgeTo ? 0 : filters.AgeTo,
            CurrentSalaryFrom: !filters.CurrentSalaryFrom
              ? 0
              : filters.CurrentSalaryFrom,
            CurrentSalaryTo: !filters.CurrentSalaryTo
              ? 0
              : filters.CurrentSalaryTo,
            ExpectedSalaryFrom: !filters.ExpectedSalaryFrom
              ? 0
              : filters.ExpectedSalaryFrom,
            ExpectedSalaryTo: !filters.ExpectedSalaryTo
              ? 0
              : filters.ExpectedSalaryTo,
          };
          onApplyFilters(newFilters);
          onOpenChange(false);
        }
      } else {
        toast.error("Please choose filter condition.");
      }
    } else {
      toast.error("Please input at least one filter.");
    }

    console.log(count);
  };

  const hasMatchingSubcategoryValue = (val: string, mainCategoryId: number) => {
    return certificateSubCategories.some((subCategory) => {
      subCategory.mainCategoryId === mainCategoryId &&
        subCategory.name.toLowerCase().includes(val.toLowerCase());
      console.log("Search Value:", val);
      console.log("was found in this subcategory?:", subCategory);
    });
  };
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-[95%] max-h-[95%] overflow-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Advance Search</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>
        <div className="flex justify-end">
          <div>
            <h1>Set Result Condition</h1>
            <div className="border border-black p-3 rounded">
              <RadioGroup
                value={filters.FilterCondition}
                className="flex space-x-4 ml-4"
                onValueChange={(value) =>
                  setFilters((prev) => ({ ...prev, FilterCondition: value }))
                }
                //MEAN
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="AND"
                    id="r1"
                    //onClick={() => setResumeType(1)}
                  />
                  <Label htmlFor="r1" className="text-nowrap">
                    AND
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="OR"
                    id="r2"
                    //onClick={() => setResumeType(2)}
                  />
                  <Label htmlFor="r2" className="text-nowrap">
                    OR
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-11 mb-5 w-full">
          <div className="flex flex-col gap-3 w-full">
            <div className="border border-black p-8">
              <h3 className="text-center text-lg font-semibold mb-2">
                Languages
              </h3>
              <div className="grid grid-cols-messages-grid gap-2 mb-4">
                <Label className="font-semibold mt-2">Language: </Label>
                <div className="flex flex-col gap-4">
                  {/* <ComboBoxLanguage
                    onSelectItem={(selectedLanguage: string) => {
                      handleFilterChange("languages", [selectedLanguage]);
                    }}
                    value={filters.languages[0] || ""}
                  /> */}
                  <ComboBoxLanguage
                    value={filters.languages[0] || ""}
                    onSelectItem={(selectedLanguage: string) => {
                      const newLanguages = [...filters.languages];
                      newLanguages[0] = selectedLanguage;
                      handleFilterChange("languages", newLanguages);
                    }}
                  />
                </div>
              </div>
              <div className="flex flex-col">
                {filters.languages.slice(1).map((language, index) => (
                  <div
                    key={index + 1}
                    className="grid grid-cols-messages-grid items-center gap-2 mb-2"
                  >
                    <div className="col-start-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        <ComboBoxLanguage
                          onSelectItem={(selectedLanguage: string) => {
                            const newLanguages = [...filters.languages];
                            newLanguages[index + 1] = selectedLanguage;
                            handleFilterChange("languages", newLanguages);
                          }}
                          value={language}
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          className="p-1"
                          onClick={() => {
                            const newLanguages = filters.languages.filter(
                              (_, i) => i !== index + 1
                            );
                            handleFilterChange("languages", newLanguages);
                          }}
                        >
                          <Trash size={16} />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="grid grid-cols-messages-grid gap-2 mb-4">
                  <div className="col-start-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        handleFilterChange("languages", [
                          ...filters.languages,
                          "",
                        ]);
                      }}
                    >
                      <PlusCircle /> Add More Language
                    </Button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-messages-grid gap-2 items-center">
                <Label className="text-muted-foreground mb-2">
                  Language Certificate:
                </Label>

                {/* <Select
                  onValueChange={(value) =>
                    handleFilterChange("Certificate", value)
                  }
                  value={filters.Certificate}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Certificate ..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Certificate</SelectLabel>
                      {certificateMainCategories?.length &&
                        certificateMainCategories.map(
                          (certificateMainCategories, index) => {
                            return (
                              <SelectItem
                                key={index}
                                value={certificateMainCategories.name}
                              >
                                {certificateMainCategories.name}
                              </SelectItem>
                            );
                          }
                        )}
                    </SelectGroup>
                  </SelectContent>
                </Select> */}

                <ComboBoxLanguageCertificate
                  mainLangCertIdValue={filters.MainLangCertificateId}
                  subLangCertIdValue={filters.SubLangCertificateId}
                  onSelectValue={(mainLangCertId, subLangCertId) => {
                    handleFilterChange("MainLangCertificateId", mainLangCertId);
                    handleFilterChange("SubLangCertificateId", subLangCertId);
                    //handleUpdateEnglishLanguageField();
                  }}
                />
                {/* <Input type="file" /> */}
              </div>
            </div>
            <div className="border border-black p-8">
              <h3 className="text-center text-lg font-semibold mb-2">
                Basic Information
              </h3>
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Nationality: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("nationality", e.target.value)
                  }
                  value={filters.nationality}
                  placeholder="(e.g) Japanese"
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Gender: </Label>
                {/* <Input type="text" /> */}
                <Select
                  onValueChange={(value) => handleFilterChange("Gender", value)}
                  value={filters.Gender}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent style={{ zIndex: 99999 }}>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-age-from-to-grid items-center gap-2 mb-4">
                <div>
                  <Label>Age Range (from - to): </Label>
                </div>

                <div className="flex flex-row gap-1">
                  <Input
                    type="number"
                    onChange={(e) => {
                      handleFilterChange("AgeFrom", e.target.value);
                    }}
                    placeholder="from"
                    value={filters.AgeFrom}
                  />
                  <Input
                    type="number"
                    onChange={(e) => {
                      handleFilterChange("AgeTo", e.target.value);
                    }}
                    placeholder="to"
                    value={filters.AgeTo}
                  />
                </div>
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Marital Status: </Label>
                {/* <Input type="text" /> */}
                <Select
                  onValueChange={(value) =>
                    handleFilterChange("MaritalStatus", value)
                  }
                  value={filters.MaritalStatus}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Marital Status" />
                  </SelectTrigger>
                  <SelectContent style={{ zIndex: 99999 }}>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="married">Married</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2 mb-3">
                <Label>Current Location: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("CurrentLocation", e.target.value)
                  }
                  placeholder=""
                  value={filters.CurrentLocation}
                />
              </div>
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-3">
                <Label>City: </Label>
                <Input
                  type="text"
                  onChange={(e) => handleFilterChange("City", e.target.value)}
                  placeholder="(e.g) Manila"
                  value={filters.City}
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Country: </Label>
                <ComboBoxCountry
                  onSelectCountry={(country: string) =>
                    handleFilterChange("country", country)
                  }
                  value={filters.country}
                  selectedCountries={[{ name: filters.country }]}
                />
              </div>
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-3">
                <Label>Current Address in Foreign Language: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("ForeignCurrentAddress", e.target.value)
                  }
                  placeholder=""
                  value={filters.ForeignCurrentAddress}
                />
              </div>
            </div>
          </div>

          {/* column 2 */}

          <div className="flex flex-col gap-3 w-full">
            <div className="border border-black p-8">
              <h3 className="text-center text-lg font-semibold mb-2">
                Work Experience
              </h3>
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-2">
                <Label>Industry: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("industry", e.target.value)
                  }
                  value={filters.industry}
                />
              </div>
              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Position: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("JobExperience", e.target.value)
                  }
                  value={filters.JobExperience}
                />
              </div>
            </div>
            <div className="border border-black p-8">
              <h3 className="text-center text-lg font-semibold mb-2">
                Skills & Certificates
              </h3>

              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Licenses: </Label>
                <ComboBoxLicense
                  onSelectLicense={(license: number) => {
                    handleFilterChange("license", license);
                    if (license == 0) {
                      setOtherLicense(true);
                    } else {
                      setOtherLicense(false);
                    }
                  }}
                  selectedLicenses={[]}
                  value={filters.license}
                />
              </div>
              {otherLicense && (
                <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                  <Label>
                    <b>Other Licenses:</b>{" "}
                  </Label>
                  <Input
                    type="text"
                    onChange={(e) =>
                      handleFilterChange("otherlicense", e.target.value)
                    }
                    placeholder=""
                    value={filters.otherlicense}
                  />
                </div>
              )}

              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Certificate: </Label>
                <ComboBoxCertificate
                  selectedCertificates={[]}
                  onSelectCertificate={(profCertificate: number) => {
                    handleFilterChange("profCertificate", profCertificate);
                    if (profCertificate == 0) {
                      setOtherCertificate(true);
                    } else {
                      setOtherCertificate(false);
                    }
                  }}
                  value={filters.profCertificate}
                />
              </div>
              {otherCertificate && (
                <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                  <Label>
                    <b>Other Certificate:</b>{" "}
                  </Label>
                  <Input
                    type="text"
                    onChange={(e) =>
                      handleFilterChange("otherCertificate", e.target.value)
                    }
                    placeholder=""
                    value={filters.otherCertificate}
                  />
                </div>
              )}
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Skills: </Label>
                <Input
                  type="text"
                  onChange={(e) => handleFilterChange("skill", e.target.value)}
                  value={filters.skill}
                />
              </div>
            </div>
            <div className="border border-black p-8">
              <h3 className="text-center text-lg font-semibold mb-2">
                Educational Background
              </h3>
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Highest Educational Attainment: </Label>
                <Select
                  value={filters.Degree}
                  onValueChange={(value) => handleFilterChange("Degree", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your attainment..." />
                  </SelectTrigger>
                  <SelectContent style={{ zIndex: 99999 }}>
                    <SelectGroup>
                      <SelectLabel>Degree</SelectLabel>
                      {educAttainmentOptions?.length &&
                        educAttainmentOptions.map(
                          (educAttainmentOption, index) => {
                            return (
                              <SelectItem
                                key={index}
                                value={educAttainmentOption.name}
                              >
                                {educAttainmentOption.name}
                              </SelectItem>
                            );
                          }
                        )}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Course: </Label>
                <Input
                  type="text"
                  onChange={(e) => handleFilterChange("Course", e.target.value)}
                  placeholder="(e.g) B.S. Computer Science"
                  value={filters.Course}
                />
              </div>
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>Major in University: </Label>
                <Input
                  type="text"
                  onChange={(e) => handleFilterChange("Major", e.target.value)}
                  placeholder="(e.g) Software Engineering                                                                                "
                  value={filters.Major}
                />
              </div>
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-4">
                <Label>University Name: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("University", e.target.value)
                  }
                  placeholder=""
                  value={filters.University}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full border border-black p-8">
            <h3 className="text-center text-lg font-semibold mb-2">
              Work Preferences
            </h3>
            <div className="grid grid-cols-messages-grid items-center gap-2">
              <Label>Employment Type: </Label>
              <Select
                value={filters.EmploymentType}
                onValueChange={(value) => {
                  handleFilterChange("EmploymentType", value);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Employment type" />
                </SelectTrigger>
                <SelectContent style={{ zIndex: 99999 }}>
                  <SelectItem
                    value="Permanent Full-Time"
                    className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                  >
                    Full-time
                  </SelectItem>
                  <SelectItem
                    value="Part-Time"
                    className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                  >
                    Part-time
                  </SelectItem>
                  <SelectItem
                    value="Freelance"
                    className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                  >
                    Freelance
                  </SelectItem>
                  <SelectItem
                    value="Project-based"
                    className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                  >
                    Project Based
                  </SelectItem>
                  <SelectItem
                    value="Internship"
                    className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                  >
                    Internship
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-messages-grid items-center gap-2">
              <Label>Preferred Jobs: </Label>

              <Input
                type="text"
                onChange={(e) => handleFilterChange("prefJob", e.target.value)}
                value={filters.prefJob}
              />
            </div>

            <div className="grid grid-cols-messages-grid items-center gap-2">
              <Label>Preferred Location: </Label>
              <Input
                type="text"
                onChange={(e) =>
                  handleFilterChange("PrefLocation", e.target.value)
                }
                value={filters.PrefLocation}
              />
            </div>

            <div className="grid grid-cols-3 items-center gap-2">
              <Label>Current Salary: </Label>
              <Select
                onValueChange={(value) =>
                  handleFilterChange("CurrentCurrency", value)
                }
                value={filters.CurrentCurrency}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Currency" />
                </SelectTrigger>
                <SelectContent style={{ zIndex: 99999 }}>
                  {mockCurrencies.map((currency) => {
                    return (
                      <SelectItem value={currency.isoCode}>
                        {currency.symbol} ({currency.isoCode})
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <Select
                onValueChange={(value) =>
                  handleFilterChange("CurrentSalaryType", value)
                }
                value={filters.CurrentSalaryType}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent style={{ zIndex: 99999 }}>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 items-center gap-2">
              <div></div>
              <Input
                type="number"
                onChange={(e) =>
                  handleFilterChange("CurrentSalaryFrom", e.target.value)
                }
                placeholder="From"
                value={filters.CurrentSalaryFrom}
              />
              <Input
                type="number"
                onChange={(e) =>
                  handleFilterChange("CurrentSalaryTo", e.target.value)
                }
                placeholder="To"
                value={filters.CurrentSalaryTo}
              />
            </div>

            <div className="grid grid-cols-3 items-center gap-2">
              <Label>Expected Salary: </Label>

              <Select
                onValueChange={(value) =>
                  handleFilterChange("ExpectedCurrency", value)
                }
                value={filters.ExpectedCurrency}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Currency" />
                </SelectTrigger>
                <SelectContent style={{ zIndex: 99999 }}>
                  {mockCurrencies.map((currency) => {
                    return (
                      <SelectItem value={currency.isoCode}>
                        {currency.symbol} ({currency.isoCode})
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <Select
                onValueChange={(value) =>
                  handleFilterChange("ExpectedSalaryType", value)
                }
                value={filters.ExpectedSalaryType}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent style={{ zIndex: 99999 }}>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 items-center gap-2">
              <div></div>
              <Input
                type="number"
                onChange={(e) =>
                  handleFilterChange("ExpectedSalaryFrom", e.target.value)
                }
                placeholder="From"
                value={filters.ExpectedSalaryFrom}
              />
              <Input
                type="number"
                onChange={(e) =>
                  handleFilterChange("ExpectedSalaryTo", e.target.value)
                }
                placeholder="To"
                value={filters.ExpectedSalaryTo}
              />
            </div>
            <div className="grid grid-cols-messages-grid items-center gap-2 mb-2">
              <Label>Availability to Start:</Label>
              <div>
                <Select
                  value={filters.AvailabilityToStart}
                  onValueChange={(value) => {
                    handleFilterChange("AvailabilityToStart", value);
                  }}
                  // disabled={!isEditing}
                >
                  <SelectTrigger className="">
                    <SelectValue placeholder="Select your availability to start" />
                  </SelectTrigger>
                  <SelectContent style={{ zIndex: 99999 }}>
                    <SelectGroup>
                      <SelectItem value="immediate">Immediate</SelectItem>
                      <SelectItem value="2-weeks">After 2 weeks</SelectItem>
                      <SelectItem value="1-month">After 1 month</SelectItem>
                      <SelectItem value="2-months">After 2 months</SelectItem>
                      <SelectItem value="3-months">After 3 months</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-messages-grid items-center gap-2 mb-2">
              <Label>Last Login:</Label>

              <div className="">
                <Select
                  onValueChange={(value) =>
                    handleFilterChange("LastLogin", value)
                  }
                  value={filters.LastLogin}
                >
                  <SelectTrigger className="">
                    <SelectValue placeholder="Select last login..." />
                  </SelectTrigger>
                  <SelectContent style={{ zIndex: 99999 }}>
                    <SelectGroup>
                      <SelectItem value="current-week">This Week</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="past-week">Past Week</SelectItem>
                      <SelectItem value="past-2-weeks">Past 2 Weeks</SelectItem>
                      <SelectItem value="past-month">Past Month</SelectItem>
                      <SelectItem value="past-3-months">
                        Past 3 Months
                      </SelectItem>
                      <SelectItem value="older">Older Than 3 Months</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={() => {
              handleClearFilters();
            }}
            variant="outline"
          >
            Clear Filters
          </Button>
          <Button
            onClick={() => {
              handleSearch();
            }}
          >
            Apply Filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ScoutAdvancedSearchDialog;
