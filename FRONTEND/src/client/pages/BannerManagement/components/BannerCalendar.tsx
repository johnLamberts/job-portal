/*******************************************************************************
     Copyright (c) JK All rights reserved.

     FILE NAME: BannerManagement.tsx
     MODULE NAME:  Client Banner
     CREATED BY: OFFSHORE-ARMAND
     DATE CREATED: 2024.12.10
     REVISION HISTORY :

     VERSION     ROUND    DATE           PIC          DESCRIPTION
     100-00-01   1     2024.04.23     OFFSHORE-ARMAND       Initial Draft
*******************************************************************************/
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import CalendarPrime from "./CalendarPrime";

interface CalendarEvent {
  id: number;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
}
type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  sendDataToParent: (data: object) => void;
  events: CalendarEvent[];
};

interface HighlightDate {
  year: number;
  month: number;
  day: number;
  availability: number;
}

const BannerCalendar = ({
  isOpen,
  onOpenChange,
  sendDataToParent,
  events,
}: Props) => {
  //const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [highlightDates, sethighlightDates] = useState<HighlightDate[]>([
    {
      year: 2025,
      month: 3,
      day: 10,
      availability: 1,
    },
    {
      year: 2025,
      month: 3,
      day: 11,
      availability: 0,
    },
    {
      year: 2025,
      month: 3,
      day: 8,
      availability: 0,
    },
    {
      year: 2025,
      month: 3,
      day: 12,
      availability: 0,
    },
  ]);
  const [isOpenModal1, setisOpenModal1] = useState(false);
  const [strValidFrom, setstrValidFrom] = useState("");
  const [strValidTo, setstrValidTo] = useState("");
  const [months, setMonths] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const handleClick = (v: string) => {
    setstrValidFrom(v);
    setisOpenModal1(true);
    sendDataToParent(v);
  };
  const saveValidity = () => {
    // setstrValidFrom(strValidFrom);
    // sendDataToParentValidty(months);
    sendDataToParent({
      validFrom: strValidFrom,
      noMonths: months,
    });
    onOpenChange(false);
    setisOpenModal1(false);
  };
  const populateValidTo = (months) => {
    const date = new Date(strValidFrom);
    date.setMonth(date.getMonth() + months);
    if (date.getDate() < new Date(strValidFrom).getDate()) {
      date.setDate(0);
    }
    return date.toISOString().split("T")[0];
  };
  useEffect(() => {
    if (months === "" || (Number(months) >= 1 && Number(months) <= 12)) {
      const newValidTo = populateValidTo(months);
      setstrValidTo(newValidTo);
    } else {
      setstrValidTo("");
    }
  }, [months]);
  const handleInputChange = (event) => {
    setInputValue(event.target.value);
    setMonths(parseInt(event.target.value));
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[35%]">
          <DialogHeader>
            <DialogTitle>Select Your Schedule</DialogTitle>
            <DialogDescription className="text-muted-foreground"></DialogDescription>
          </DialogHeader>

          <div className="flex justify-center">
            <CalendarPrime testParams={highlightDates}></CalendarPrime>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BannerCalendar;
