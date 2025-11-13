import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ISearchReportedReviews } from "@/models/adminModels/IReportedReviews";
import { Eraser, Search } from "lucide-react";
import { useState } from "react";

const ReasonOfReportList = [
  {
    value: "Harassment or Hate Speech",
    display: "Harassment or Hate Speech",
  },
  {
    value: "Spam or Fake Content",
    display: "Spam or Fake Content",
  },
  {
    value: "Off-Topic or Irrelevant",
    display: "Off-Topic or Irrelevant",
  },
  {
    value: "Conflict of Interest",
    display: "Conflict of Interest",
  },
  {
    value: "Inappropriate Content",
    display: "Inappropriate Content",
  },
  {
    value: "Personal Information",
    display: "Personal Information",
  },
  {
    value: "Violation of Terms",
    display: "Violation of Terms",
  },
];

type Props = {
  onSearchChange: (filters: ISearchReportedReviews) => void;
};
const SearchReportedReviews = ({ onSearchChange }: Props) => {
  const [companyName, setCompanyName] = useState<string>("");
  const [rating, setRating] = useState<string>("all");
  const [reason, setReason] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [status, setStatus] = useState({
    reviewed: true,
    pending: true,
  });
  const handleSearch = () => {
    const selectedStatuses = Object.entries(status)
      .filter(([_, isChecked]) => isChecked)
      .map(([key]) => key as "reviewed" | "pending");

    onSearchChange({
      companyName,
      rating: rating !== "all" ? parseInt(rating) : undefined,
      reasonForReporting: reason,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
      status: selectedStatuses.length > 0 ? selectedStatuses : undefined,
    });
  };
  const handleStatusChange = (key: "reviewed" | "pending") => {
    setStatus((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleClearSearch = () => {
    setCompanyName("");
    setRating("all");
    setReason("");
    setDateFrom("");
    setDateTo("");
    setStatus({ reviewed: true, pending: true });
  };
  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Check only on Backspace or Delete
    if (
      e.key === "Backspace" &&
      companyName.trim() === "" &&
      reason.trim() === ""
    ) {
      handleSearch();
    }
  };

  return (
    <div className="flex flex-wrap items-start gap-2">
      <Card className="w-[90%] md:w-auto">
        <CardHeader className="py-2">
          <CardTitle className="text-lg">Filter by</CardTitle>
        </CardHeader>
        <CardContent className="py-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
          >
            <div className="grid grid-cols-3 md:grid-cols-2 gap-2">
              <Input
                type="text"
                placeholder="Company Name"
                className="w-full"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                onKeyUp={handleKeyUp}
              />
              <div className="flex gap-2">
                <Select value={rating} onValueChange={(val) => setRating(val)}>
                  <SelectTrigger className="w-full md:w-[150px]">
                    <SelectValue placeholder="Select Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="all"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      -- All Ratings --
                    </SelectItem>{" "}
                    {/* Empty option */}
                    <SelectItem
                      value="1"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      ⭐
                    </SelectItem>
                    <SelectItem
                      value="2"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      ⭐⭐
                    </SelectItem>
                    <SelectItem
                      value="3"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      ⭐⭐⭐
                    </SelectItem>
                    <SelectItem
                      value="4"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      ⭐⭐⭐⭐
                    </SelectItem>
                    <SelectItem
                      value="5"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      ⭐⭐⭐⭐⭐
                    </SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-2 border-2 rounded-md border-slate-300 py-2 px-2">
                  <Label className="block">Status: </Label>
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="reviewed"
                      checked={status.reviewed}
                      onCheckedChange={() => handleStatusChange("reviewed")}
                    />
                    <div className="grid gap-2">
                      <Label htmlFor="reviewed">Reviewed</Label>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="pending"
                      checked={status.pending}
                      onCheckedChange={() => handleStatusChange("pending")}
                    />
                    <div className="grid gap-2">
                      <Label htmlFor="pending">Pending</Label>
                    </div>
                  </div>
                </div>
              </div>
              {/* <Input
                type="text"
                placeholder="Reason for reporting"
                className="w-full"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                onKeyUp={handleKeyUp}
              /> */}
              <Select
                value={reason}
                onValueChange={(value) => setReason(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Reason for reporting" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup className="tracking-wider">
                    {ReasonOfReportList.map((item, index) => (
                      <SelectItem
                        key={index}
                        value={item.value}
                        className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                      >
                        {item.display}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              <div className="flex flex-col md:flex-row gap-2 items-end">
                <div className="w-full border-2 border-slate-300 rounded-md px-2 py-2 space-y-2">
                  <Label className="block">Date Reported</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <Input
                      type="date"
                      className="w-full block"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                    <Input
                      type="date"
                      className="w-full block"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </div>
                </div>
                <Button type="submit" onClick={handleSearch}>
                  <Search className="w-4 h-4" />
                  Search
                </Button>
                <Button variant="outline" onClick={handleClearSearch}>
                  <Eraser className="w-4 h-4" />
                  Clear
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
export default SearchReportedReviews;
