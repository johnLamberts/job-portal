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

type Props = {
  onNextPage: () => void;
};

const FormPageTwo = ({ onNextPage }: Props) => {
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Personal Details
        </DialogTitle>
      </div>
      <ScrollArea className="h-[calc(100vh-350px)] mt-4 pr-6 pb-6">
        <form className="px-2">
          <div className="grid grid-cols-2 mb-6 gap-2">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">First Name</Label>
              <Input
                type="text"
                placeholder="Enter your first name"
                className="border border-border"
              />
            </div>

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Last Name</Label>
              <Input
                type="text"
                placeholder="Enter your last name"
                className="border border-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 mb-6 gap-2">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Middle Name</Label>
              <Input
                type="text"
                placeholder="Enter your middle name"
                className="border border-border"
              />
            </div>

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Nickname</Label>
              <Input
                type="text"
                placeholder="Enter your nickname"
                className="border border-border"
              />
            </div>
          </div>

          <Separator className="my-4" />

          <Label className="text-muted-foreground">Present Address</Label>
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
          </div>

          <div className="grid grid-cols-2 mb-6 gap-2">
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
          </div>

          <div className="grid grid-cols-2 mb-6 gap-2">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Citizenship</Label>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Please Select Citizenship" />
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

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Civil Status</Label>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Select Civil Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Civil Status</SelectLabel>
                    <SelectItem value="apple">Apple</SelectItem>
                    <SelectItem value="banana">Banana</SelectItem>
                    <SelectItem value="blueberry">Blueberry</SelectItem>
                    <SelectItem value="grapes">Grapes</SelectItem>
                    <SelectItem value="pineapple">Pineapple</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 mb-6 gap-2">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">Blood Type</Label>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Select Blood Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Civil Status</SelectLabel>
                    <SelectItem value="apple">Apple</SelectItem>
                    <SelectItem value="banana">Banana</SelectItem>
                    <SelectItem value="blueberry">Blueberry</SelectItem>
                    <SelectItem value="grapes">Grapes</SelectItem>
                    <SelectItem value="pineapple">Pineapple</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end items-center mt-8">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div>
        </form>
      </ScrollArea>
    </>
  );
};

export default FormPageTwo;
