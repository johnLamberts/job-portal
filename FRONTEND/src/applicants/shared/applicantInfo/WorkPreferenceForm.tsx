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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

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

type Props = {
  onNextPage: () => void;
  onPrevPage: () => void;
};

const WorkPreferenceForm = ({ onNextPage, onPrevPage }: Props) => {
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Work Preferences
        </DialogTitle>
        <DialogDescription className="text-center text-muted-foreground text-sm">
          The following questions will help you identify your work preferences.
          Read each question to identify the answer that best describes your
          preference.
        </DialogDescription>
      </div>
      <ScrollArea className="h-[calc(100vh-270px)] mt-4 pr-6 pb-6">
        <form className="px-2 flex flex-col gap-2">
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

          <div className="flex flex-col mb-6 gap-2">
            <div className="flex items-center gap-2">
              <Badge className="px-2">2</Badge>
              <Label className="text-muted-foreground">Preferred Jobs</Label>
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
              <Badge className="px-2">3</Badge>
              <Label className="text-muted-foreground">
                Preferred Employment Type:
              </Label>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Input type="text" placeholder="Select preferred work setup" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Employment Type</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked={false}>
                  Permanent Full-time
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={true}>
                  Part-time
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={true}>
                  Freelance
                </DropdownMenuCheckboxItem>

                <DropdownMenuCheckboxItem checked={true}>
                  Project Based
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
              <Badge variant="secondary">Part-time</Badge>
              <Badge variant="secondary">Freelance</Badge>
              <Badge variant="secondary">Project Based</Badge>
            </div>
          </div>

          <div className="flex flex-col mb-5">
            <div className="flex items-center gap-1 mb-2">
              <Badge className="px-2 ">4</Badge>
              <Label className="text-muted-foreground">
                My Current Salary (optional):
              </Label>
            </div>

            <div className="grid grid-cols-salary-cols-grid mb-3 gap-2">
              <div>
                <Label className="text-muted-foreground mb-2">Currency:</Label>
                <Select>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select here..." />
                  </SelectTrigger>
                  <SelectContent>
                    {mockCurrencies.map((currency) => {
                      return (
                        <SelectItem value={currency.isoCode}>
                          {currency.symbol} ({currency.isoCode})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-muted-foreground mb-2">
                  From <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Input type="number" placeholder="Salary Range (from)" />
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">
                  To <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Input type="number" placeholder="Salary Range (to)" />
              </div>
            </div>

            <div className="grid grid-cols-2">
              <div className="flex gap-2">
                <RadioGroup defaultValue="comfortable" className="flex ">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="default" id="r1" />
                    <Label htmlFor="r1">Monthly</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="comfortable" id="r2" />
                    <Label htmlFor="r2">Annually</Label>
                  </div>
                </RadioGroup>
              </div>
              {/* <Select>
                  <SelectTrigger className="">
                    <SelectValue placeholder="Select your current salary" />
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
                </Select> */}
            </div>
            {/* <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Select your current salary" />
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
            </Select> */}
          </div>

          <div className="flex flex-col mb-5">
            <div className="flex items-center gap-1 mb-2">
              <Badge className="px-2 ">5</Badge>
              <Label className="text-muted-foreground">
                My Expected Salary{" "}
                <span className="text-red-600 font-semibold">*</span>:
              </Label>
            </div>

            <div className="grid grid-cols-salary-cols-grid mb-3 gap-2">
              <div>
                <Label className="text-muted-foreground mb-2">Currency:</Label>
                <Select>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select here..." />
                  </SelectTrigger>
                  <SelectContent>
                    {mockCurrencies.map((currency) => {
                      return (
                        <SelectItem value={currency.isoCode}>
                          {currency.symbol} ({currency.isoCode})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-muted-foreground mb-2">
                  From <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Input type="number" placeholder="Salary Range (from)" />
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">
                  To <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Input type="number" placeholder="Salary Range (to)" />
              </div>
            </div>

            <div className="grid grid-cols-2">
              <div className="flex gap-2">
                <RadioGroup defaultValue="comfortable" className="flex ">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="default" id="r1" />
                    <Label htmlFor="r1">Monthly</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="comfortable" id="r2" />
                    <Label htmlFor="r2">Annually</Label>
                  </div>
                </RadioGroup>
              </div>
              {/* <Select>
                  <SelectTrigger className="">
                    <SelectValue placeholder="Select your current salary" />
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
                </Select> */}
            </div>
            {/* <Select>
              <SelectTrigger className="">
                <SelectValue placeholder="Select your current salary" />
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
            </Select> */}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col mb-5">
              <div className="flex items-center gap-1 mb-2">
                <Badge className="px-2 ">6</Badge>
                <Label className="text-muted-foreground">
                  Availability to Start:
                </Label>
              </div>
              <Select>
                <SelectTrigger className="">
                  <SelectValue placeholder="Select your availability to start" />
                </SelectTrigger>
                <SelectContent>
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

          {/* <div className="flex flex-col mb-5">
            <div className="flex items-center gap-1 mb-2">
              <Badge className="px-2 ">5</Badge>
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
          </div> */}

          {/* <div className="flex flex-col mb-6 gap-2">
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
            </DropdownMenu> */}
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

          {/* <div className="mt-2 flex gap-2">
              <Badge variant="secondary">Hybrid</Badge>
              <Badge variant="secondary">Remote</Badge>
            </div>
          </div> */}

          {/* <div className="flex justify-end items-center mt-8">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}

          <div className="flex justify-between items-center gap-2 mt-8">
            <Button variant="outline" onClick={() => onPrevPage()}>
              Previous
            </Button>
            <Button onClick={() => onNextPage()}>Next</Button>
          </div>
        </form>
      </ScrollArea>
    </>
  );
};

export default WorkPreferenceForm;
