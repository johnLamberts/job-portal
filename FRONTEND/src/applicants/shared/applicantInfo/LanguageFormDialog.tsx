import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "@/components/ui/select";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  ChevronsUpDown,
  Plus,
  PlusCircle,
  PlusCircleIcon,
  X,
} from "lucide-react";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { useState } from "react";
import ComboBoxLanguage from "../ComboBox/ComboBoxLanguage";

type Props = {
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile

  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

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

const languageSkillRating = [
  { value: "10" },
  { value: "9" },
  { value: "8" },
  { value: "7" },
  { value: "6" },
  { value: "5" },
  { value: "4" },
  { value: "3" },
  { value: "2" },
  { value: "1" },
];

interface AddedLanguage {
  index: number;
  name: string;
  speakingSkill: string;
  listeningSkill: string;
  writingSkill: string;
}

interface Language {
  name: string;
  speakingSkill: string;
  listeningSkill: string;
  writingSkill: string;
  certificate: string;
}

interface CertificateMainCategory {
  id: number;
  name: string;
}

interface CertificateSubCategory {
  id: number;
  mainCategoryId: number;
  name: string;
}

const LanguageFormDialog = ({
  actionType,
  onNextPage,
  onPrevPage,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  const [addedLanguageList, setAddedLanguageList] = useState<AddedLanguage[]>(
    []
  );

  const [firstLanguage, setFirstLanguage] = useState<Language>({
    name: "",
    speakingSkill: "",
    listeningSkill: "",
    writingSkill: "",
    certificate: "",
  });

  const [filteredMainCategories, setFilteredMainCategories] = useState<
    CertificateMainCategory[]
  >(certificateMainCategories);

  const [filteredSubCategories, setFilteredSubCategories] =
    useState<CertificateSubCategory | null>(null);

  const hasSubCategories = (mainCategoryId: number) => {
    return certificateSubCategories.some(
      (subCategory) => subCategory.mainCategoryId === mainCategoryId
    );
  };

  const hasMatchingSubcategoryValue = (val: string, mainCategoryId: number) => {
    return certificateSubCategories.some((subCategory) => {
      subCategory.mainCategoryId === mainCategoryId &&
        subCategory.name.toLowerCase().includes(val.toLowerCase());
      console.log("Search Value:", val);
      console.log("was found in this subcategory?:", subCategory);
    });
  };

  const removeLanguage = (id: number) => {
    setAddedLanguageList((prevList) =>
      prevList.filter((language) => language.index !== id)
    );
  };

  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Languages
        </DialogTitle>
      </div>
      <ScrollArea className="h-[calc(100vh-270px)] mt-4 pr-6 pb-6">
        <form className="px-2">
          {/* <div className="mb-4">
            <CardDescription className="text-lg font-semibold">
              Languages
            </CardDescription>
          </div> */}

          <Card className="grid grid-cols mb-6 gap-2">
            <CardContent className="p-4 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col">
                  <Label className="text-muted-foreground font-bold text-base mb-2">
                    First Language{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>
                  <ComboBoxLanguage defaultValue={"8"} />
                </div>
              </div>

              <div className="flex justify-start items-start gap-2 ">
                <div>
                  <Label className="text-muted-foreground mb-2">
                    Speaking:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Listening:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Writing:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col">
                  <Label className="text-muted-foreground mb-2">
                    Language Certificate (optional):
                  </Label>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex justify-between"
                      >
                        {firstLanguage?.certificate
                          ? firstLanguage.certificate
                          : "Select certificate..."}

                        <ChevronsUpDown />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      {/* <DropdownMenuLabel>Certificates</DropdownMenuLabel> */}
                      <Input
                        placeholder="Filter Certificate..."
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
                      <ScrollArea className="h-60">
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
                                        setFirstLanguage((prev) => ({
                                          ...prev,
                                          certificate: subCategory.name,
                                        }));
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
                                setFirstLanguage((prev) => ({
                                  ...prev,
                                  certificate: category.name,
                                }));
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
            </CardContent>
          </Card>

          <Card className="grid grid-cols mb-6 gap-2">
            <CardContent className="p-4 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col">
                  <Label className="text-muted-foreground font-bold text-base mb-2">
                    Second Language (optional)
                    {/* <span className="text-red-600 font-semibold">*</span> */}
                  </Label>
                  <ComboBoxLanguage defaultValue={"3"} />
                </div>
              </div>

              <div className="flex justify-start items-start gap-2 ">
                <div>
                  <Label className="text-muted-foreground mb-2">
                    Speaking:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Listening:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Writing:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Certificate (optional):
                  </Label>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex justify-between"
                      >
                        {firstLanguage?.certificate
                          ? firstLanguage.certificate
                          : "Select certificate..."}

                        <ChevronsUpDown />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      {/* <DropdownMenuLabel>Certificates</DropdownMenuLabel> */}
                      <Input
                        placeholder="Filter Certificate..."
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
                      <ScrollArea className="h-60">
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
                                        setFirstLanguage((prev) => ({
                                          ...prev,
                                          certificate: subCategory.name,
                                        }));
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
                                setFirstLanguage((prev) => ({
                                  ...prev,
                                  certificate: category.name,
                                }));
                              }}
                            >
                              {category.name}
                            </DropdownMenuItem>
                          );
                        })}
                      </ScrollArea>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="grid grid-cols mb-6 gap-2">
            <CardContent className="p-4 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col">
                  <Label className="text-muted-foreground font-bold text-base mb-2">
                    Third Language (optional)
                    {/* <span className="text-red-600 font-semibold">*</span> */}
                  </Label>
                  <ComboBoxLanguage defaultValue={""} />
                </div>
              </div>

              <div className="flex justify-start items-start gap-2 ">
                <div>
                  <Label className="text-muted-foreground mb-2">
                    Speaking:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Listening:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Writing:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Certificate (optional):
                  </Label>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex justify-between"
                      >
                        {firstLanguage?.certificate
                          ? firstLanguage.certificate
                          : "Select certificate..."}

                        <ChevronsUpDown />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      {/* <DropdownMenuLabel>Certificates</DropdownMenuLabel> */}
                      <Input
                        placeholder="Filter Certificate..."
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
                      <ScrollArea className="h-60">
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
                                        setFirstLanguage((prev) => ({
                                          ...prev,
                                          certificate: subCategory.name,
                                        }));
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
                                setFirstLanguage((prev) => ({
                                  ...prev,
                                  certificate: category.name,
                                }));
                              }}
                            >
                              {category.name}
                            </DropdownMenuItem>
                          );
                        })}
                      </ScrollArea>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>

          {addedLanguageList.length != 0 ? (
            <>
              {addedLanguageList.map((addedLanguage, index) => {
                return (
                  <Card key={index} className="grid grid-cols mb-6 gap-2">
                    <CardContent className="p-4 flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        <div className="flex flex-col">
                          <Label className="text-muted-foreground font-bold text-base mb-2">
                            {index + 4}th Language (optional)
                            {/* <span className="text-red-600 font-semibold">*</span> */}
                          </Label>
                          <ComboBoxLanguage defaultValue={""} />
                        </div>

                        <div
                          className="cursor-pointer p-2 rounded hover:bg-secondary"
                          onClick={() => {
                            removeLanguage(addedLanguage.index);
                          }}
                        >
                          <X size={12} />
                        </div>
                      </div>

                      <div className="flex justify-start items-start gap-2 ">
                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Speaking:{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>
                          </Label>

                          <Select defaultValue="">
                            <SelectTrigger className="">
                              <SelectValue placeholder="Rating" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectLabel>Rating</SelectLabel>
                                {languageSkillRating.map((rating) => {
                                  return (
                                    <SelectItem value={rating.value}>
                                      {rating.value}
                                    </SelectItem>
                                  );
                                })}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Listening:{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>
                          </Label>

                          <Select>
                            <SelectTrigger className="">
                              <SelectValue placeholder="Rating" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectLabel>Rating</SelectLabel>
                                {languageSkillRating.map((rating) => {
                                  return (
                                    <SelectItem value={rating.value}>
                                      {rating.value}
                                    </SelectItem>
                                  );
                                })}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Writing:{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>
                          </Label>

                          <Select>
                            <SelectTrigger className="">
                              <SelectValue placeholder="Rating" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectLabel>Rating</SelectLabel>
                                {languageSkillRating.map((rating) => {
                                  return (
                                    <SelectItem value={rating.value}>
                                      {rating.value}
                                    </SelectItem>
                                  );
                                })}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Certificate (optional):
                          </Label>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="outline"
                                className="flex justify-between"
                              >
                                {firstLanguage?.certificate
                                  ? firstLanguage.certificate
                                  : "Select certificate..."}

                                <ChevronsUpDown />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56">
                              {/* <DropdownMenuLabel>Certificates</DropdownMenuLabel> */}
                              <Input
                                placeholder="Filter Certificate..."
                                onChange={(e) => {
                                  const searchValue =
                                    e.target.value.toLowerCase();
                                  setFilteredMainCategories(
                                    certificateMainCategories.filter(
                                      (category) => {
                                        const mainCategoryName =
                                          category.name.toLowerCase();
                                        return (
                                          mainCategoryName.includes(
                                            searchValue
                                          ) ||
                                          hasMatchingSubcategoryValue(
                                            searchValue,
                                            category.id
                                          )
                                        );
                                      }
                                    )
                                  );
                                }}
                              />
                              <DropdownMenuSeparator />
                              <ScrollArea className="h-60">
                                {filteredMainCategories.map((category) => {
                                  const subCategories =
                                    certificateSubCategories.filter(
                                      (subCategory) =>
                                        subCategory.mainCategoryId ===
                                        category.id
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
                                                setFirstLanguage((prev) => ({
                                                  ...prev,
                                                  certificate: subCategory.name,
                                                }));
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
                                        setFirstLanguage((prev) => ({
                                          ...prev,
                                          certificate: category.name,
                                        }));
                                      }}
                                    >
                                      {category.name}
                                    </DropdownMenuItem>
                                  );
                                })}
                              </ScrollArea>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </>
          ) : (
            <div></div>
          )}

          <div className="flex justify-end mb-6">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                const nextIndex =
                  addedLanguageList.length > 0
                    ? addedLanguageList[addedLanguageList.length - 1].index + 1
                    : 1;
                const newLanguage = {
                  index: nextIndex,
                  name: "",
                  speakingSkill: "",
                  writingSkill: "",
                  listeningSkill: "",
                };
                setAddedLanguageList([...addedLanguageList, newLanguage]);
              }}
            >
              <PlusCircleIcon className="text-muted-foreground" />
              Add more language
            </Button>
          </div>

          <Card className="grid grid-cols mb-6 gap-2">
            <CardContent className="p-4 flex flex-col gap-3">
              <div className="flex flex-col">
                <Label className="text-muted-foreground font-bold text-base mb-2">
                  English Language
                  <span className="text-red-600 font-semibold">*</span>
                </Label>
                <ComboBoxLanguage defaultValue={""} />
              </div>

              <div className="flex justify-start items-start gap-2 ">
                <div>
                  <Label className="text-muted-foreground mb-2">
                    Speaking:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Listening:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Writing:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Rating</SelectLabel>
                        {languageSkillRating.map((rating) => {
                          return (
                            <SelectItem value={rating.value}>
                              {rating.value}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-muted-foreground mb-2">
                    Certificate (optional):
                  </Label>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex justify-between"
                      >
                        {firstLanguage?.certificate
                          ? firstLanguage.certificate
                          : "Select certificate..."}

                        <ChevronsUpDown />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      {/* <DropdownMenuLabel>Certificates</DropdownMenuLabel> */}
                      <Input
                        placeholder="Filter Certificate..."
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
                      <ScrollArea className="h-60">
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
                                        setFirstLanguage((prev) => ({
                                          ...prev,
                                          certificate: subCategory.name,
                                        }));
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
                                setFirstLanguage((prev) => ({
                                  ...prev,
                                  certificate: category.name,
                                }));
                              }}
                            >
                              {category.name}
                            </DropdownMenuItem>
                          );
                        })}
                      </ScrollArea>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>

          {actionType === "afterRegistration" ? (
            <div className="flex justify-between items-center gap-3 mt-8">
              <Button variant="outline" onClick={() => onPrevPage()}>
                Previous
              </Button>
              <Button onClick={() => onNextPage()}>Next</Button>
            </div>
          ) : (
            <div className="flex justify-end items-center gap-2 mt-8">
              {/* This will be changed in to cancel */}
              <Button variant="outline" onClick={() => onCancelProfileUpdate()}>
                Cancel
              </Button>
              <Button onClick={() => onSaveProfile()}>Save</Button>
            </div>
          )}
          {/* <div className="flex justify-end items-center mt-8">
            
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}
        </form>
      </ScrollArea>
    </>
  );
};

export default LanguageFormDialog;
