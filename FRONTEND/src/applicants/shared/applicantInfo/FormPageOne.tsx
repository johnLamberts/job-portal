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

type Props = {
  onNextPage: () => void;
};

const FormPageOne = ({ onNextPage }: Props) => {
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Work Preferences
        </DialogTitle>
        <DialogDescription className="text-center text-muted-foreground text-sm">
          The following questions will help you identify your work preferences.
          Read each question to identify the answer that best describes your
          preference.
        </DialogDescription>
      </div>
      <ScrollArea className="h-[calc(100vh-350px)] mt-4 pr-6 pb-6">
        <form className="px-2">
          <div className="flex flex-col mb-6 gap-2">
            <div className="flex items-center gap-2 ">
              <Badge className="px-2">1</Badge>
              <Label className="text-muted-foreground">
                My Dream Country to Work:
              </Label>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Input type="text" placeholder="My Dream Country to Work:" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Countries</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem>Philippines</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={true}>
                  Japan
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={true}>
                  Korea
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {/* <Select>
                            <SelectTrigger className="">
                                <SelectValue placeholder="Select your Dream Country" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                <SelectLabel>Country</SelectLabel>
                                <SelectItem value="63">Philippines</SelectItem>
                                <SelectItem value="123">Japan</SelectItem>
                                <SelectItem value="34">Korea</SelectItem>
                                
                                </SelectGroup>
                            </SelectContent>
                            </Select> */}

            <div className="mt-2 flex gap-2">
              <Badge variant="secondary">Philippines</Badge>
              <Badge variant="secondary">Japan</Badge>
              <Badge variant="secondary">Korea</Badge>
            </div>
          </div>

          <div className="flex flex-col mb-5">
            <div className="flex items-center gap-1 mb-2">
              <Badge className="px-2 ">2</Badge>
              <Label className="text-muted-foreground">
                My Expected Salary:
              </Label>
            </div>
            <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Select your Expected Salary" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Salary Range</SelectLabel>
                  <SelectItem value="63">25k - 45k</SelectItem>
                  <SelectItem value="123">50k - 75k</SelectItem>
                  <SelectItem value="34">80k - 100k</SelectItem>
                  <SelectItem value="34">120k+</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col mb-6 gap-2">
            <div className="flex items-center gap-2">
              <Badge className="px-2">3</Badge>
              <Label className="text-muted-foreground">
                Job Position that I want
              </Label>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Input
                  type="text"
                  placeholder="Please select preferred Job Position"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Job Title</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked={true}>
                  Software Engineer
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={true}>
                  Cloud Engineer
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={false}>
                  Nurse
                </DropdownMenuCheckboxItem>

                <DropdownMenuCheckboxItem checked={false}>
                  Teacher
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {/* <Select>
                            <SelectTrigger className="">
                                <SelectValue placeholder="Select your Dream Country" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                <SelectLabel>Country</SelectLabel>
                                <SelectItem value="63">Philippines</SelectItem>
                                <SelectItem value="123">Japan</SelectItem>
                                <SelectItem value="34">Korea</SelectItem>
                                
                                </SelectGroup>
                            </SelectContent>
                            </Select> */}

            <div className="mt-2 flex gap-2">
              <Badge variant="secondary">Software Engineer</Badge>
              <Badge variant="secondary">Cloud Engineer</Badge>
            </div>
          </div>

          <div className="flex flex-col mb-6 gap-2">
            <div className="flex items-center gap-2">
              <Badge className="px-2">4</Badge>
              <Label className="text-muted-foreground">I prefer working:</Label>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Input type="text" placeholder="Select preferred work setup" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Work Setup</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked={false}>
                  On-Site
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={true}>
                  Hybrid
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={true}>
                  Remote
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {/* <Select>
                            <SelectTrigger className="">
                                <SelectValue placeholder="Select your Dream Country" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                <SelectLabel>Country</SelectLabel>
                                <SelectItem value="63">Philippines</SelectItem>
                                <SelectItem value="123">Japan</SelectItem>
                                <SelectItem value="34">Korea</SelectItem>
                                
                                </SelectGroup>
                            </SelectContent>
                            </Select> */}

            <div className="mt-2 flex gap-2">
              <Badge variant="secondary">Hybrid</Badge>
              <Badge variant="secondary">Remote</Badge>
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

export default FormPageOne;
