import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import ComboBoxLanguage from "../ComboBox/ComboBoxLanguage";
import { Minus, PlusCircleIcon, X } from "lucide-react";
import { useState } from "react";
import { ComboBoxPhoneCode } from "../ComboBox/ComboBoxPhoneCode";

type Props = {
  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or updating profile
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onFillUpLater: () => void; // This prop is used to invoke that this will be filled out later
  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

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

const PersonalInformationFormDialog = ({
  actionType,
  onNextPage,
  onFillUpLater,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  const [addedLanguageList, setAddedLanguageList] = useState<AddedLanguage[]>(
    []
  );

  const removeLanguage = (id: number) => {
    setAddedLanguageList((prevList) =>
      prevList.filter((language) => language.index !== id)
    );
  };
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Personal Information
        </DialogTitle>
        <div className="w-[80%] mx-auto">
          <DialogDescription className="text-center text-muted-foreground text-sm">
            Please complete the required details below to apply for jobs. The
            information you provide will be used to create an auto-generated
            resume.
          </DialogDescription>
        </div>
      </div>
      <ScrollArea className="h-[calc(100vh-270px)] mt-4 pr-6 pb-6">
        <form className="px-2">
          <div className="grid grid-cols-2 mb-6 gap-2">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                First Name <span className="text-red-600 font-semibold">*</span>
              </Label>
              <Input type="text" placeholder="Auto filled" />
            </div>

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Last Name <span className="text-red-600 font-semibold">*</span>
              </Label>
              <Input type="text" placeholder="Auto filled" />
            </div>
          </div>

          <div className="grid grid-cols-2 mb-6 gap-2">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Middle Name</Label>
              <Input type="text" placeholder="Enter your middle name" />
            </div>

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Nickname</Label>
              <Input type="text" placeholder="Enter your nickname" />
            </div>
          </div>

          <div className="grid grid-cols-2">
            <div className="flex flex-col mb-4">
              <Label className="text-muted-foreground mb-2">
                Foreign Name (optional)
              </Label>
              <Input type="text" placeholder="Enter your foreign name" />
            </div>
          </div>

          <Separator className="my-4" />

          {/* <Label className="text-muted-foreground">Present Address</Label>
          <div className="grid grid-cols-2 mb-6 gap-2">
            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Please Select Country" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Country</SelectLabel>
                  <SelectItem value="apple">Apple</SelectItem>
                  <SelectItem value="banana">Banana</SelectItem>
                  <SelectItem value="blueberry">Blueberry</SelectItem>
                  <SelectItem value="grapes">Grapes</SelectItem>
                  <SelectItem value="pineapple">Pineapple</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Please Select Province" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Country</SelectLabel>
                  <SelectItem value="apple">Apple</SelectItem>
                  <SelectItem value="banana">Banana</SelectItem>
                  <SelectItem value="blueberry">Blueberry</SelectItem>
                  <SelectItem value="grapes">Grapes</SelectItem>
                  <SelectItem value="pineapple">Pineapple</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 mb-6 gap-2">
            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Please Select City" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Country</SelectLabel>
                  <SelectItem value="apple">Apple</SelectItem>
                  <SelectItem value="banana">Banana</SelectItem>
                  <SelectItem value="blueberry">Blueberry</SelectItem>
                  <SelectItem value="grapes">Grapes</SelectItem>
                  <SelectItem value="pineapple">Pineapple</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Please Select Brgy" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Country</SelectLabel>
                  <SelectItem value="apple">Apple</SelectItem>
                  <SelectItem value="banana">Banana</SelectItem>
                  <SelectItem value="blueberry">Blueberry</SelectItem>
                  <SelectItem value="grapes">Grapes</SelectItem>
                  <SelectItem value="pineapple">Pineapple</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <Separator className="my-4" />

          <Label className="text-muted-foreground">Permanent Address</Label>
          <div className="grid grid-cols-2 mb-6 gap-2">
            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Please Select Country" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Country</SelectLabel>
                  <SelectItem value="apple">Apple</SelectItem>
                  <SelectItem value="banana">Banana</SelectItem>
                  <SelectItem value="blueberry">Blueberry</SelectItem>
                  <SelectItem value="grapes">Grapes</SelectItem>
                  <SelectItem value="pineapple">Pineapple</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Please Select Province" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Country</SelectLabel>
                  <SelectItem value="apple">Apple</SelectItem>
                  <SelectItem value="banana">Banana</SelectItem>
                  <SelectItem value="blueberry">Blueberry</SelectItem>
                  <SelectItem value="grapes">Grapes</SelectItem>
                  <SelectItem value="pineapple">Pineapple</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 mb-6 gap-2">
            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Please Select City" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Country</SelectLabel>
                  <SelectItem value="apple">Apple</SelectItem>
                  <SelectItem value="banana">Banana</SelectItem>
                  <SelectItem value="blueberry">Blueberry</SelectItem>
                  <SelectItem value="grapes">Grapes</SelectItem>
                  <SelectItem value="pineapple">Pineapple</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Please Select Brgy" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Country</SelectLabel>
                  <SelectItem value="apple">Apple</SelectItem>
                  <SelectItem value="banana">Banana</SelectItem>
                  <SelectItem value="blueberry">Blueberry</SelectItem>
                  <SelectItem value="grapes">Grapes</SelectItem>
                  <SelectItem value="pineapple">Pineapple</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <Separator className="my-4" />

          <div className="grid grid-cols-2 mb-6 gap-2">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Date of Birth
              </Label>
              <Input type="date" className="border border-border" />
            </div>

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Place of Birth
              </Label>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Please Select Country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Country</SelectLabel>
                    <SelectItem value="apple">Apple</SelectItem>
                    <SelectItem value="banana">Banana</SelectItem>
                    <SelectItem value="blueberry">Blueberry</SelectItem>
                    <SelectItem value="grapes">Grapes</SelectItem>
                    <SelectItem value="pineapple">Pineapple</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div> */}

          {/* <div className="grid grid-cols-2 mb-6 gap-2">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Gender</Label>
              <RadioGroup
                defaultValue="enableScout"
                className="flex items-center gap-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="enableScout" id="r1" />
                  <Label htmlFor="enableScout">Male</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="disableScout" id="r2" />
                  <Label htmlFor="disableScout">Female</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Age</Label>
              <Input
                type="number"
                className="border border-border"
                defaultValue={22}
              />
            </div>
          </div> */}

          <div className="flex flex-col mb-4">
            <Label className="text-muted-foreground mb-2">
              Email address{" "}
              <span className="text-red-600 font-semibold">*</span>
            </Label>
            <Input type="email" placeholder="Auto filled" />
          </div>

          <div className="grid grid-cols-phone-field-grid gap-3 items-end mb-6">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Phone No. <span className="text-red-600 font-semibold">*</span>
              </Label>
              {/* <Input type='text' className='border border-border' placeholder='Country Code'/> */}
              <ComboBoxPhoneCode />
              {/* <Select>
                    <SelectTrigger className="">
                      <SelectValue placeholder="Country Code" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Country Code</SelectLabel>
                        <SelectItem value="63">+63</SelectItem>
                        <SelectItem value="123">+123</SelectItem>
                        <SelectItem value="34">+34</SelectItem>
                        <SelectItem value="99">+99</SelectItem>
                        <SelectItem value="27">+27</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select> */}
            </div>

            <div className="flex flex-col">
              <Input type="text" />
            </div>
          </div>

          <div className="grid grid-cols-2 mb-6 gap-2">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Gender <span className="text-red-600 font-semibold">*</span>
              </Label>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Auto Filled" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="apple">Male</SelectItem>
                    <SelectItem value="banana">Female</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Birthdate <span className="text-red-600 font-semibold">*</span>
              </Label>
              <Input type="date" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-6">
            <div className="flex flex-col gap-2">
              <Label className="text-muted-foreground">
                Marital Status{" "}
                <span className="text-red-600 font-semibold">*</span>
              </Label>

              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Please Select Marital Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="apple">Single</SelectItem>
                    <SelectItem value="banana">Married</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid mb-4">
            <div className="flex flex-col gap-1">
              <Label className="text-muted-foreground">
                Current Address{" "}
                <span className="text-red-600 font-semibold">*</span>
              </Label>
              <Input
                type="text"
                placeholder="Your full address is auto filled here..."
              />
            </div>
          </div>

          {/* <div>
            <Label className="text-muted-foreground">
              Current Address{" "}
              <span className="text-red-600 font-semibold">*</span>
            </Label>
            <div className="grid grid-cols-2 mb-6 gap-2">
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Auto filled" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Country</SelectLabel>
                    <SelectItem value="apple">Apple</SelectItem>
                    <SelectItem value="banana">Banana</SelectItem>
                    <SelectItem value="blueberry">Blueberry</SelectItem>
                    <SelectItem value="grapes">Grapes</SelectItem>
                    <SelectItem value="pineapple">Pineapple</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Auto filled" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>City</SelectLabel>
                    <SelectItem value="apple">Apple</SelectItem>
                    <SelectItem value="banana">Banana</SelectItem>
                    <SelectItem value="blueberry">Blueberry</SelectItem>
                    <SelectItem value="grapes">Grapes</SelectItem>
                    <SelectItem value="pineapple">Pineapple</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 mb-6 gap-2">
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Auto filled" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Province</SelectLabel>
                    <SelectItem value="apple">Apple</SelectItem>
                    <SelectItem value="banana">Banana</SelectItem>
                    <SelectItem value="blueberry">Blueberry</SelectItem>
                    <SelectItem value="grapes">Grapes</SelectItem>
                    <SelectItem value="pineapple">Pineapple</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div> */}

          <div className="grid grid-cols-2">
            <div className="flex flex-col mb-6">
              <Label className="text-muted-foreground mb-2">
                2x2 Photo (optional), max 3MB
              </Label>
              <Input type="file" />
            </div>
          </div>

          {actionType === "afterRegistration" ? (
            <div className="flex justify-end items-center gap-2 mt-8">
              <Button variant="outline" onClick={() => onFillUpLater()}>
                Fill up later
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
        </form>
      </ScrollArea>
    </>
  );
};

export default PersonalInformationFormDialog;
