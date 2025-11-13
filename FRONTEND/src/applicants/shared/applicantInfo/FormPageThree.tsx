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
import { Plus, PlusCircle } from "lucide-react";

type Props = {
  onNextPage: () => void;
};

const FormPageThree = ({ onNextPage }: Props) => {
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Language
        </DialogTitle>
      </div>
      <ScrollArea className="h-[calc(100vh-350px)] mt-4 pr-6 pb-6">
        <form className="px-2">
          <div className="grid grid-cols-2 mb-6 gap-4">
            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Bilingual Language
              </Label>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Select Language" />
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

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Proficiency Level
              </Label>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Select Proficiency Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Proficiency Level</SelectLabel>
                    <SelectItem value="n2">N2</SelectItem>
                    <SelectItem value="n3">N3</SelectItem>
                    <SelectItem value="n4">N4</SelectItem>
                    <SelectItem value="n5">N5</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Bilingual Language
              </Label>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Select Language" />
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

            <div className="flex flex-col">
              <Label className="text-muted-foreground mb-2">
                Proficiency Level
              </Label>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Select Proficiency Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Proficiency Level</SelectLabel>
                    <SelectItem value="n2">N2</SelectItem>
                    <SelectItem value="n3">N3</SelectItem>
                    <SelectItem value="n4">N4</SelectItem>
                    <SelectItem value="n5">N5</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end items-center">
            <Button variant="outline" size="icon">
              <PlusCircle />
            </Button>
          </div>

          <div className="flex justify-end items-center mt-8">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div>
        </form>
      </ScrollArea>
    </>
  );
};

export default FormPageThree;
