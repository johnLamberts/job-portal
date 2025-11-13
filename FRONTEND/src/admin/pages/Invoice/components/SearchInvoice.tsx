import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IInvoiceQueryParams } from "@/models/adminModels/IInvoice";
import { Eraser, Search } from "lucide-react";
import { useState } from "react";

type Props = {
  onSearchChange: (filters: IInvoiceQueryParams) => void;
};
const SearchInvoice = ({ onSearchChange }: Props) => {
  const [companyName, setCompanyName] = useState<string>("");
  const [invoiceNumber, setInvoiceNumber] = useState<string>("");
  const [dateOrderedFrom, setDateOrderedFrom] = useState<string>("");
  const [dateOrderedTo, setDateOrderedTo] = useState<string>("");
  const [dueDateFrom, setDueDateFrom] = useState<string>("");
  const [dueDateTo, setDueDateTo] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const handleSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const input = e.currentTarget.value.trim();

    // Trigger when Enter is pressed
    if (e.key === "Enter") {
      executeSearch();
    }

    // Trigger when field becomes empty using Backspace/Delete
    if ((e.key === "Backspace" || e.key === "Delete") && input === "") {
      executeSearch();
    }
  };

  const executeSearch = () => {
    onSearchChange({
      companyName,
      invoiceNumber,
      dateOrderedFrom: dateOrderedFrom ? new Date(dateOrderedFrom) : undefined,
      dateOrderedTo: dateOrderedTo ? new Date(dateOrderedTo) : undefined,
      dueDateFrom: dueDateFrom ? new Date(dueDateFrom) : undefined,
      dueDateTo: dueDateTo ? new Date(dueDateTo) : undefined,
      status: status || undefined,
    });
  };

  const handleClearSearch = () => {
    setCompanyName("");
    setInvoiceNumber("");
    setDateOrderedFrom("");
    setDateOrderedTo("");
    setDueDateFrom("");
    setDueDateTo("");
    setStatus("");
    onSearchChange({
      companyName: "",
      invoiceNumber: "",
      dateOrderedFrom: undefined,
      dateOrderedTo: undefined,
      dueDateFrom: undefined,
      dueDateTo: undefined,
      status: undefined,
    });
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      e.key === "Backspace" &&
      companyName.trim() === "" &&
      invoiceNumber.trim() === "" &&
      dateOrderedFrom.trim() === "" &&
      dateOrderedTo.trim() === "" &&
      dueDateFrom.trim() === "" &&
      dueDateTo.trim() === "" &&
      status.trim() === ""
    ) {
      executeSearch();
    }
  };
  return (
    <div className="w-full lg:w-2/3">
      <Card className="p-4 w-full hover:scale-103 hover:border-yellow-500 hover:border-[2px]">
        <CardContent className="p-0">
          <h2 className="text-md font-bold mb-3">Filter by</h2>
          <div className="grid grid-cols-1 gap-3 mb-2 w-full">
            <label className="text-xs font-medium text-gray-700">
              Date Ordered
            </label>
            <div className="flex gap-1 -mt-2">
              <Input
                type="date"
                value={dateOrderedFrom}
                onChange={(e) => setDateOrderedFrom(e.target.value)}
                placeholder="From"
                className="w-[80%] block text-[12px] font-normal dark:[color-scheme:dark]"
              />
              <Input
                type="date"
                value={dateOrderedTo}
                onChange={(e) => setDateOrderedTo(e.target.value)}
                placeholder="To"
                className="w-[80%] block text-[12px] font-normal dark:[color-scheme:dark]"
              />
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company Name"
                className="w-full text-[12px] font-normal"
                onKeyUp={handleSearchKey}
              />
              <Input
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="Invoice Number"
                className="w-full text-[12px] font-normal"
                onKeyUp={handleSearchKey}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 mb-2 w-full">
            <label className="text-xs font-medium text-gray-700">
              Due Date
            </label>
            <div className="flex gap-1 -mt-2">
              <Input
                type="date"
                value={dueDateFrom}
                onChange={(e) => setDueDateFrom(e.target.value)}
                placeholder="From"
                className="w-[80%] block text-[12px] dark:[color-scheme:dark]"
              />
              <Input
                type="date"
                value={dueDateTo}
                onChange={(e) => {
                  setDueDateTo(e.target.value);
                }}
                placeholder="To"
                className="w-[80%] block text-[12px] dark:[color-scheme:dark]"
              />
              <Select
                value={status}
                onValueChange={(value) => setStatus(value)}
              >
                <SelectTrigger className="w-full text-[12px]">
                  <SelectValue placeholder="Payment Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    value="paid"
                    className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                  >
                    Paid
                  </SelectItem>
                  <SelectItem
                    value="pending"
                    className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                  >
                    Pending
                  </SelectItem>
                  <SelectItem
                    value="void"
                    className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                  >
                    Void
                  </SelectItem>
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant="default"
                onClick={executeSearch}
                className="text-[12px] w-[42%]"
              >
                <Search />
                Search
              </Button>

              <Button
                variant="outline"
                onClick={handleClearSearch}
                className="text-[12px] w-[41%]"
              >
                <Eraser />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
export default SearchInvoice;
