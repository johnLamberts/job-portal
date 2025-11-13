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
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ComboBoxLanguage from "@/applicants/shared/ComboBox/ComboBoxLanguage";
import { Button } from "@/components/ui/button";
import { ChevronsUpDown, PlusCircle, Trash, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useState } from "react";
import ComboBoxIndustry from "@/applicants/shared/ComboBox/ComboBoxIndustry";
import ComboBoxLicense from "@/applicants/shared/ComboBox/ComboBoxLicense";
import ComboBoxCertificate from "@/applicants/shared/ComboBox/ComboBoxCertificate";
import ComboBoxMainSkill, {
  MainSkill,
} from "@/applicants/shared/ComboBox/ComboBoxMainSkill";
import { toast } from "sonner";
import { adminApi } from "@/services/axiosInstance";
import { useQuery } from "@tanstack/react-query";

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
  onClearFilters: any;
};
interface Filters {
  firstName: string;
  lastName: string;
  middleName: string;
  foreignName: string;
  dateOfBirth: string;
  address: string;
  city: string;
  phoneNumber: string;
  email: string;
  country: string;
  industry: string;
  license: number;
  skill: number[];
  profCertificate: number;
  prefJob: number;
  gender: string;
  nationality: string;
  AgeFrom: number;
  AgeTo: number;
  MaritalStatus: string;
  CurrentLocation: string;
  LastLogin: string;
  languages: string[];
  MainCategory: string;
  Certificate: string;
  Major: string;
  Course: string;
  jobExperience: string;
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
}

const ApplicantAdvancedSearchDialog = ({
  isOpen,
  onOpenChange,
  onApplyFilters,
  onClearFilters,
}: Props) => {
  const [filteredMainCategories, setFilteredMainCategories] = useState<
    CertificateMainCategory[]
  >(certificateMainCategories);
  //const [filters, setFilters] = useState({});
  const [filteredSubCategories, setFilteredSubCategories] =
    useState<CertificateSubCategory | null>(null);
  //const [certificate, setCertificate] = useState("");
  const [employmentType, setEmploymentType] = useState<string>("");
  const hasSubCategories = (mainCategoryId: number) => {
    return certificateSubCategories.some(
      (subCategory) => subCategory.mainCategoryId === mainCategoryId
    );
  };
  const mainskills = useQuery({
    queryFn: async () => {
      const response = await adminApi.get<MainSkill[]>(
        "/api/applicant/main-skills"
      );
      return response.data;
    },
    queryKey: ["main-skills"],
  });
  const [selectedSkills, setSelectedSkills] = useState<number[]>([]);
  const [filters, setFilters] = useState<Filters>({
    firstName: "",
    lastName: "",
    middleName: "",
    foreignName: "",
    dateOfBirth: "",
    address: "",
    city: "",
    phoneNumber: "",
    email: "",
    country: "",
    industry: "",
    license: 0,
    skill: [],
    profCertificate: 0,
    prefJob: 0,
    gender: "",
    nationality: "",
    AgeFrom: 0,
    AgeTo: 0,
    CurrentLocation: "",
    LastLogin: "",
    languages: [],
    MainCategory: "",
    Certificate: "",
    Major: "",
    Course: "",
    MaritalStatus: "",
    jobExperience: "",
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
  //       jobExperience: "",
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

  const handleFilterChange = (key: string, value: any) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      [key]: value,
    }));
  };
  // const handleClose = (open: boolean) => {
  //   if (!open) {
  //     setFilters({
  //       firstName: "",
  //       lastName: "",
  //       middleName: "",
  //       foreignName: "",
  //       dateOfBirth: "",
  //       address: "",
  //       city: "",
  //       phoneNumber: "",
  //       email: "",
  //       country: "",
  //       industry: "",
  //       license: 0,
  //       skill: 0,
  //       profCertificate: 0,
  //       prefJob: 0,
  //       gender: "",
  //       nationality: "",
  //       AgeFrom: 0,
  //       AgeTo: 0,
  //       CurrentLocation: "",
  //       MaritalStatus: "",
  //       LastLogin: "",
  //       languages: [],
  //       MainCategory: "",
  //       Certificate: "",
  //       Major: "",
  //       Course: "",
  //       jobExperience: "",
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
  //     });
  //   }
  //   onOpenChange(open);
  // };

  const handleClearFilters = () => {
    setFilters({
      firstName: "",
      lastName: "",
      middleName: "",
      foreignName: "",
      dateOfBirth: "",
      address: "",
      city: "",
      phoneNumber: "",
      email: "",
      country: "",
      industry: "",
      license: 0,
      skill: [],
      profCertificate: 0,
      prefJob: 0,
      gender: "",
      MaritalStatus: "",
      nationality: "",
      AgeFrom: 0,
      AgeTo: 0,
      CurrentLocation: "",
      LastLogin: "",
      languages: [],
      MainCategory: "",
      Certificate: "",
      Major: "",
      Course: "",
      jobExperience: "",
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
    });
    setSelectedSkills([]);
    document.querySelectorAll("input").forEach((input) => (input.value = ""));
    document
      .querySelectorAll("select")
      .forEach((select) => (select.value = ""));
    onClearFilters();
    // onOpenChange(false);
  };

  const handleSearch = () => {
    filters.skill = selectedSkills;
    console.log("filters", filters);
    if (Object.values(filters).some((value) => value != "")) {
      onApplyFilters(filters);
      onOpenChange(false);
    } else {
      toast.error("Please input at least one filter.");
    }
  };

  const hasMatchingSubcategoryValue = (val: string, mainCategoryId: number) => {
    return certificateSubCategories.some((subCategory) => {
      subCategory.mainCategoryId === mainCategoryId &&
        subCategory.name.toLowerCase().includes(val.toLowerCase());
      console.log("Search Value:", val);
      console.log("was found in this subcategory?:", subCategory);
    });
  };
  const handleSkillSelect = (skillId: number) => {
    setSelectedSkills((prev) => {
      if (!prev.includes(skillId)) {
        return [...prev, skillId];
      }
      return prev;
    });
  };
  useEffect(() => {});
  return (
    <>
      {isOpen && <div className="fixed inset-0 z-40 bg-black/80" />}
      <Dialog open={isOpen} onOpenChange={onOpenChange} modal={false}>
        <DialogContent className="max-w-[95%] max-h-[90vh] overflow-y-auto px-4">
          <DialogHeader>
            <DialogTitle className="text-xl">Advance Search</DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 mb-5 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            <div className="flex flex-col gap-3 w-full">
              <h3 className="text-center text-lg font-semibold mb-2">
                Basic Information
              </h3>
              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Firstname: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("firstName", e.target.value)
                  }
                  value={filters.firstName}
                  placeholder="(e.g) Juan"
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Lastname: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("lastName", e.target.value)
                  }
                  value={filters.lastName}
                  placeholder="(e.g) Santos"
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Middlename: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("middleName", e.target.value)
                  }
                  value={filters.middleName}
                  placeholder="(e.g) Dela Cruz"
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Foreign Name: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("foreignName", e.target.value)
                  }
                  value={filters.foreignName}
                  placeholder="(e.g) John Smith Doe"
                />
              </div>
              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Date of birth: </Label>
                <Input
                  type="date"
                  onChange={(e) =>
                    handleFilterChange("dateOfBirth", e.target.value)
                  }
                  value={filters.dateOfBirth}
                  className="block"
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Address: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("address", e.target.value)
                  }
                  value={filters.address}
                  placeholder="(e.g) 1234 Mabini Street Barangay San Isidro Makati City, Metro Manila"
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>City: </Label>
                <Input
                  type="text"
                  onChange={(e) => handleFilterChange("city", e.target.value)}
                  value={filters.city}
                  placeholder="(e.g) Philippines"
                />
              </div>
            </div>
            <div className="flex flex-col mt-12 gap-3 w-full">
              <div className="grid grid-cols-messages-grid items-center gap-2">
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

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Gender: </Label>
                {/* <Input type="text" /> */}
                <Select
                  onValueChange={(value) => handleFilterChange("gender", value)}
                  value={filters.gender}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="Male"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Male
                    </SelectItem>
                    <SelectItem
                      value="Female"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Female
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-age-from-to-grid items-center gap-2">
                <Label>Age Range (from - to): </Label>
                <Input
                  type="number"
                  onChange={(e) =>
                    handleFilterChange("AgeFrom", e.target.value)
                  }
                  placeholder="from"
                  value={filters.AgeFrom}
                />
                <Input
                  type="number"
                  onChange={(e) => handleFilterChange("AgeTo", e.target.value)}
                  placeholder="to"
                  value={filters.AgeTo}
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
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
                  <SelectContent>
                    <SelectItem
                      value="1"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Single
                    </SelectItem>
                    <SelectItem
                      value="2"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Married
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Current Location: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("CurrentLocation", e.target.value)
                  }
                  placeholder="(e.g) Philippines"
                  value={filters.CurrentLocation}
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2 ">
                <Label>Country: </Label>
                {/* <ComboBoxCountry
                  onSelectCountry={(country: string) =>
                    handleFilterChange("country", country)
                  }
                  value={filters.country}
                  selectedCountries={[{ name: filters.country }]}
                /> */}
                <ComboBoxCountry
                  onSelectCountry={(country: string) =>
                    handleFilterChange("country", country)
                  }
                  value={filters.country}
                  selectedCountries={[{ name: filters.country }]}
                />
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
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem
                          value="current-week"
                          className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                        >
                          This Week
                        </SelectItem>
                        <SelectItem
                          value="today"
                          className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                        >
                          Today
                        </SelectItem>
                        <SelectItem
                          value="past-week"
                          className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                        >
                          Past Week
                        </SelectItem>
                        <SelectItem
                          value="past-2-weeks"
                          className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                        >
                          Past 2 Weeks
                        </SelectItem>
                        <SelectItem
                          value="past-month"
                          className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                        >
                          Past Month
                        </SelectItem>
                        <SelectItem
                          value="past-3-months"
                          className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                        >
                          Past 3 Months
                        </SelectItem>
                        <SelectItem
                          value="older"
                          className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                        >
                          Older Than 3 Months
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* column 2 */}

            <div className="flex flex-col gap-3 w-full">
              {/* <div className="grid grid-cols-messages-grid items-center gap-2">
              <Label>Language Spoken: </Label>
              <Input type="text" />
            </div> */}

              <h3 className="text-center text-lg font-semibold mb-2">
                Languages
              </h3>
              <div className="grid grid-cols-messages-grid items-center gap-2 mb-2">
                <Label className="font-semibold">Language: </Label>
                <ComboBoxLanguage
                  onSelectItem={(selectedLanguage: string) => {
                    handleFilterChange("languages", [selectedLanguage]);
                  }}
                  value={filters.languages[0] || ""}
                />
              </div>
              <div className="flex flex-col">
                {filters.languages.slice(1).map((language, index) => (
                  <div
                    key={index + 1}
                    className="grid grid-cols-messages-grid items-center gap-2 mb-2"
                  >
                    <Label className="font-semibold">Language Filter: </Label>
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
                ))}
              </div>
              <div className="flex justify-end mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleFilterChange("languages", [...filters.languages, ""]);
                  }}
                >
                  <PlusCircle /> Add More Language
                </Button>
              </div>

              <div className="grid grid-cols-messages-grid gap-2">
                <Label className="text-muted-foreground mb-2">
                  Language Certificate:
                </Label>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex justify-between">
                      {filters.Certificate
                        ? filters.Certificate
                        : "Select certificate..."}
                      <ChevronsUpDown />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    <Input
                      placeholder="Filter Certificate..."
                      value={filters.Certificate}
                      onChange={(e) => {
                        const searchValue = e.target.value.toLowerCase();
                        setFilteredMainCategories(
                          certificateMainCategories.filter((category) => {
                            const mainCategoryName =
                              category.name.toLowerCase();
                            return (
                              mainCategoryName.includes(searchValue) ||
                              hasMatchingSubcategoryValue(
                                searchValue,
                                category.id
                              )
                            );
                          })
                        );
                      }}
                    />
                    <DropdownMenuSeparator />
                    <ScrollArea viewportRef={null} className="h-60">
                      {filteredMainCategories.map((category) => {
                        const subCategories = certificateSubCategories.filter(
                          (subCategory) =>
                            subCategory.mainCategoryId === category.id
                        );

                        return subCategories.length > 0 ? (
                          <DropdownMenuSub key={category.id}>
                            <DropdownMenuSubTrigger>
                              {category.name}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                              <DropdownMenuSubContent>
                                {subCategories.map((subCategory) => (
                                  <DropdownMenuItem
                                    key={subCategory.id}
                                    onClick={() => {
                                      handleFilterChange(
                                        "Certificate",
                                        subCategory.name
                                      );
                                    }}
                                  >
                                    {subCategory.name}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuSubContent>
                            </DropdownMenuPortal>
                          </DropdownMenuSub>
                        ) : (
                          <DropdownMenuItem
                            key={category.id}
                            onClick={() => {
                              handleFilterChange("Certificate", category.name);
                            }}
                          >
                            {category.name}
                          </DropdownMenuItem>
                        );
                      })}
                    </ScrollArea>
                  </DropdownMenuContent>
                </DropdownMenu>
                {/* <Input type="file" /> */}
              </div>
            </div>

            <div className="flex flex-col gap-3 w-full">
              <h3 className="text-center text-lg font-semibold mb-2">
                Work & Education
              </h3>
              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Course: </Label>
                <Input
                  type="text"
                  onChange={(e) => handleFilterChange("Course", e.target.value)}
                  placeholder="(e.g) Information Technology"
                  value={filters.Course}
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Major: </Label>
                <Input
                  type="text"
                  onChange={(e) => handleFilterChange("Major", e.target.value)}
                  placeholder=""
                  value={filters.Major}
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Industry: </Label>
                <ComboBoxIndustry
                  placeholderVal={"Select Industry"}
                  onSelectIndustry={(industry: string) =>
                    handleFilterChange("industry", industry)
                  }
                  value={filters.industry}
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Job Experience: </Label>
                <Input
                  type="text"
                  onChange={(e) =>
                    handleFilterChange("jobExperience", e.target.value)
                  }
                  value={filters.jobExperience}
                />
              </div>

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
                  <SelectContent>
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
                <Label>Licenses: </Label>
                <ComboBoxLicense
                  onSelectLicense={(license: number) =>
                    handleFilterChange("license", license)
                  }
                  value={filters.license}
                  selectedLicenses={[]}
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Certificate: </Label>
                <ComboBoxCertificate
                  onSelectCertificate={(profCertificate: number) =>
                    handleFilterChange("profCertificate", profCertificate)
                  }
                  value={filters.profCertificate}
                  selectedCertificates={[]}
                />
              </div>

              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Skills: </Label>
                <ComboBoxMainSkill
                  onSelect={(skillId: number) => {
                    handleFilterChange("skill", skillId);

                    // Append ID to state
                    setSelectedSkills((prev) => {
                      if (!prev.includes(skillId)) {
                        return [...prev, skillId];
                      }
                      return prev;
                    });
                  }}
                  selectedMainSkills={filters.skill}
                  mainSkills={mainskills.data || []}
                  selectedMainSkillId={undefined}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedSkills.map((skillId) => {
                  const skill = mainskills.data?.find((s) => s.id === skillId);
                  return skill ? (
                    <span
                      key={skillId}
                      onClick={() =>
                        setSelectedSkills((prev) =>
                          prev.filter((id) => id !== skillId)
                        )
                      }
                      className="flex items-center gap-1 text-sm rounded-md border-2 py-1 px-2 border-blue-500 text-blue-800 bg-blue-100 font-semibold cursor-pointer hover:bg-blue-200"
                    >
                      {skill.name} <X />
                    </span>
                  ) : null;
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 w-full">
              <h3 className="text-center text-lg font-semibold mb-2">
                Work Preferences
              </h3>
              <div className="grid grid-cols-messages-grid items-center gap-2">
                <Label>Preferred Jobs: </Label>
                {/* <Input type="text" /> */}
                <ComboBoxIndustry
                  placeholderVal={"Select Preferred Jobs"}
                  onSelectIndustry={(prefJob: string) =>
                    handleFilterChange("prefJob", prefJob)
                  }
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
                  <SelectContent>
                    {mockCurrencies.map((currency, index) => {
                      return (
                        <SelectItem
                          key={index}
                          value={currency.isoCode}
                          className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                        >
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
                  <SelectContent>
                    <SelectItem
                      value="monthly"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Monthly
                    </SelectItem>
                    <SelectItem
                      value="annual"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Annual
                    </SelectItem>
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
                  <SelectContent>
                    {mockCurrencies.map((currency, index) => {
                      return (
                        <SelectItem
                          key={index}
                          value={currency.isoCode}
                          className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                        >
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
                  <SelectContent>
                    <SelectItem
                      value="monthly"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Monthly
                    </SelectItem>
                    <SelectItem
                      value="annual"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Annual
                    </SelectItem>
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
              onClick={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
            >
              Apply Filters
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ApplicantAdvancedSearchDialog;
