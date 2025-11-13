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

const FormPageFour = ({ onNextPage }: Props) => {
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Education and Licenses
        </DialogTitle>
      </div>
      <ScrollArea className="h-[calc(100vh-350px)] mt-4 pr-6 pb-6">
        <form className="px-2">
          <div className="mb-8">
            <div className="mb-2">
              <Label className="text-muted-foreground font-semibold text-lg">
                College
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <Input
                type="text"
                className="border border-border"
                placeholder="Name of School"
              />
              <Input
                type="text"
                className="border border-border"
                placeholder="School Address"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <Input
                type="text"
                className="border border-border"
                placeholder="Course / Major"
              />
              <Input
                type="text"
                className="border border-border"
                placeholder="Certificates"
              />
            </div>

            <div className="grid grid-cols-2 mb-6 gap-2">
              <div>
                <Label className="text-muted-foreground mb-2">Date From</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date From"
                />
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">Date Until</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date Until"
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="mb-8">
            <div className="mb-2">
              <Label className="text-muted-foreground font-semibold text-lg">
                High School
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <Input
                type="text"
                className="border border-border"
                placeholder="Name of School"
              />
              <Input
                type="text"
                className="border border-border"
                placeholder="School Address"
              />
            </div>

            <div className="grid grid-cols-2 mb-6 gap-2">
              <div>
                <Label className="text-muted-foreground mb-2">Date From</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date From"
                />
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">Date Until</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date Until"
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="mb-8">
            <div className="mb-2">
              <Label className="text-muted-foreground font-semibold text-lg">
                Elementary
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <Input
                type="text"
                className="border border-border"
                placeholder="Name of School"
              />
              <Input
                type="text"
                className="border border-border"
                placeholder="School Address"
              />
            </div>

            <div className="grid grid-cols-2 mb-6 gap-2">
              <div>
                <Label className="text-muted-foreground mb-2">Date From</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date From"
                />
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">Date Until</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date Until"
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="mb-8">
            <div className="mb-2">
              <Label className="text-muted-foreground font-semibold text-lg">
                Masteral
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <Input
                type="text"
                className="border border-border"
                placeholder="Name of School"
              />
              <Input
                type="text"
                className="border border-border"
                placeholder="School Address"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <Input
                type="text"
                className="border border-border"
                placeholder="Course / Major"
              />
              <Input
                type="text"
                className="border border-border"
                placeholder="Certificates"
              />
            </div>

            <div className="grid grid-cols-2 mb-6 gap-2">
              <div>
                <Label className="text-muted-foreground mb-2">Date From</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date From"
                />
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">Date Until</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date Until"
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="mb-8">
            <div className="mb-2">
              <Label className="text-muted-foreground font-semibold text-lg">
                Vocational
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <Input
                type="text"
                className="border border-border"
                placeholder="Name of School"
              />
              <Input
                type="text"
                className="border border-border"
                placeholder="School Address"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <Input
                type="text"
                className="border border-border"
                placeholder="Course / Major"
              />
              <Input
                type="text"
                className="border border-border"
                placeholder="Certificates"
              />
            </div>

            <div className="grid grid-cols-2 mb-6 gap-2">
              <div>
                <Label className="text-muted-foreground mb-2">Date From</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date From"
                />
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">Date Until</Label>
                <Input
                  type="date"
                  className="border border-border"
                  placeholder="Date Until"
                />
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="flex flex-col">
            <div className="mb-2">
              <Label className="text-muted-foreground font-semibold text-lg">
                Licenses
              </Label>
            </div>
            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Please Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Language</SelectLabel>
                  <SelectItem value="japanese">Japanese</SelectItem>
                  <SelectItem value="123">50k - 75k</SelectItem>
                  <SelectItem value="34">80k - 100k</SelectItem>
                  <SelectItem value="34">120k+</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end items-center mt-8">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div>
        </form>
      </ScrollArea>
    </>
  );
};

export default FormPageFour;
