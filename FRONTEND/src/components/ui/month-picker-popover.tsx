import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { CalendarIcon } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import { MonthPicker } from "./month-picker";
import { formatDate } from "date-fns";

type MonthPickerPopoverTypes = {
  month: string | undefined;
  setMonth: Dispatch<SetStateAction<string>>;
};
function MonthPickerPopover({ month, setMonth }: MonthPickerPopoverTypes) {
  const [open, setOpen] = useState<boolean>(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            " justify-start text-left font-normal",
            !month && "text-muted-foreground",
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {month ? (
            `${formatDate(new Date(month), "MMM yyyy")}`
          ) : (
            <span>Pick a month range</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <MonthPicker
          selectedMonth={month ? new Date(month) : new Date()}
          onMonthSelect={(val) => {
            // console.log(month);
            val.setHours(val.getHours() + 8);
            setMonth(val.toString());
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export default MonthPickerPopover;
