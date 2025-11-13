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
import { IPremiumMemebersQueryParams } from "@/models/adminModels/IMembership";
import { Eraser, Search } from "lucide-react";
import { useState } from "react";

type Props = {
  onSearchChange: (filters: IPremiumMemebersQueryParams) => void;
};
const SearchPremiumMembers = ({ onSearchChange }: Props) => {
  const [startDateFrom, setstartDateFrom] = useState<string>("");
  const [startDateTo, setstartDateTo] = useState<string>("");
  const [badgeStatus, setStatus] = useState<string>("");
  const [membership, setMembership] = useState<string>("");
  const [companyName, setCompanyName] = useState<string>("");
  const [nextBillingCycleFrom, setnextBillingCycleFrom] = useState<string>("");
  const [nextBillingCycleTo, setnextBillingCycleTo] = useState<string>("");
  const [paymentSource, setPaymentSource] = useState<string>("");
  const [billingArrangement, setbillingArrangement] = useState<string>("");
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
      startDateFrom: startDateFrom ? new Date(startDateFrom) : undefined,
      startDateTo: startDateTo ? new Date(startDateTo) : undefined,
      badgeStatus,
      membership,
      companyName,
      nextBillingCycleFrom: nextBillingCycleFrom
        ? new Date(nextBillingCycleFrom)
        : undefined,
      nextBillingCycleTo: nextBillingCycleTo
        ? new Date(nextBillingCycleTo)
        : undefined,
      paymentSource: paymentSource || undefined,
      billingArrangement,
    });
  };

  const handleClearSearch = () => {
    setstartDateFrom("");
    setstartDateTo("");
    setStatus("");
    setMembership("");
    setCompanyName("");
    setnextBillingCycleFrom("");
    setnextBillingCycleTo("");
    setPaymentSource("");
    setbillingArrangement("");
    onSearchChange({
      startDateFrom: undefined,
      startDateTo: undefined,
      badgeStatus: "",
      membership: "",
      companyName: "",
      nextBillingCycleFrom: undefined,
      nextBillingCycleTo: undefined,
      paymentSource: "",
      billingArrangement: "",
    });
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      e.key === "Backspace" &&
      startDateFrom.trim() === "" &&
      startDateTo.trim() === "" &&
      badgeStatus.trim() === "" &&
      membership.trim() === "" &&
      companyName.trim() === "" &&
      nextBillingCycleFrom.trim() === "" &&
      nextBillingCycleTo.trim() === "" &&
      paymentSource.trim() === "" &&
      billingArrangement.trim() === ""
    ) {
      executeSearch();
    }
  };
  return (
    <div className="w-full lg:w-2/3">
      <Card className="p-4 w-full hover:scale-103 hover:border-yellow-500 hover:border-[2px]">
        <CardContent className="p-0">
          <h2 className="text-md font-bold mb-3">Filter by</h2>
          <div className="grid grid-cols-3 gap-3 mb-2 w-full">
            <div className="flex flex-col mt-1">
              <label className="text-xs font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <div className="flex gap-1">
                <Input
                  type="date"
                  value={startDateFrom}
                  onChange={(e) => setstartDateFrom(e.target.value)}
                  placeholder="From"
                  className="w-[50%] block text-[12px] dark:[color-scheme:dark]"
                />
                <Input
                  type="date"
                  value={startDateTo}
                  onChange={(e) => setstartDateTo(e.target.value)}
                  placeholder="To"
                  className="w-[50%] block text-[12px] dark:[color-scheme:dark]"
                />
              </div>
            </div>

            <div className="col-span-2">
              <div className="flex gap-2 pt-6">
                <Select
                  value={badgeStatus}
                  onValueChange={(value) => setStatus(value)}
                >
                  <SelectTrigger className="w-[90%] text-[12px]">
                    <SelectValue placeholder="Badge Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="ACTIVE"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Active
                    </SelectItem>
                    <SelectItem
                      value="EXPIRED"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Expired
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={membership}
                  onValueChange={(value) => setMembership(value)}
                >
                  <SelectTrigger className="w-[90%] text-[12px]">
                    <SelectValue placeholder="Membership" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="Gold"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Gold
                    </SelectItem>
                    <SelectItem
                      value="Silver"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Silver
                    </SelectItem>
                    <SelectItem
                      value="Bronze"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Bronze
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Company Name"
                  className="w-[90%] text-[12px]"
                  onKeyUp={handleSearchKey}
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 items-end">
            <div className="flex flex-col">
              <label className="text-xs font-medium text-gray-700 mb-1">
                Next Billing Cycle
              </label>
              <div className="flex gap-1">
                <Input
                  type="date"
                  value={nextBillingCycleFrom}
                  onChange={(e) => setnextBillingCycleFrom(e.target.value)}
                  placeholder="From"
                  className="w-[50%] block text-[12px] dark:[color-scheme:dark]"
                />
                <Input
                  type="date"
                  value={nextBillingCycleTo}
                  onChange={(e) => {
                    setnextBillingCycleTo(e.target.value);
                  }}
                  placeholder="To"
                  className="w-[50%] block text-[12px] dark:[color-scheme:dark]"
                />
              </div>
            </div>
            <div className="col-span-2">
              <div className="flex gap-2 pt-6">
                <Select
                  value={paymentSource}
                  onValueChange={(value) => setPaymentSource(value)}
                >
                  <SelectTrigger className="w-[90%] text-[12px]">
                    <SelectValue placeholder="Payment Source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="Bank Transfer"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Bank Transfer
                    </SelectItem>
                    <SelectItem
                      value="Paypal"
                      className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Paypal
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={billingArrangement}
                  onValueChange={(value) => setbillingArrangement(value)}
                >
                  <SelectTrigger className="w-[90%] text-[12px]">
                    <SelectValue placeholder="Billing Arrangement" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="Auto Renew"
                      className="cursor-pointer text-[12px] data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Auto Renew
                    </SelectItem>
                    <SelectItem
                      value="Offline"
                      className="cursor-pointer text-[12px] data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                    >
                      Offline
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  variant="default"
                  className="text-[11px]"
                  onClick={executeSearch}
                >
                  <Search />
                  Search
                </Button>

                <Button variant="outline" onClick={handleClearSearch}>
                  <Eraser />
                  {/* Reset */}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
export default SearchPremiumMembers;
