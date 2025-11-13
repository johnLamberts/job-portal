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
import { useEffect } from "react";
import { useState, useRef } from "react";
import { Calendar } from "primereact/calendar";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Margin } from "@mui/icons-material";
import { setDate } from "date-fns";
type Props = {
  highlightDates: Array<object>;
  valid_from: string;
  monthsNo: number;
  openDatePicker: boolean;
};
const CalendarPrime = ({
  highlightDates,
  valid_from,
  monthsNo,
  openDatePicker,
}: Props) => {
  const [dates, setDates] = useState<Date[]>([]);
  const [cmonthsNo, setmonthsNo] = useState(0);
  const [isInvalid, setisInvalid] = useState(false);
  const calendarRef = useRef(null);

  useEffect(() => {
    if (highlightDates.length > 0) {
      setTimeout(() => {
        document.body.style.pointerEvents = null;
        document
          .querySelectorAll(".p-datepicker.p-component.p-ripple-disabled")
          .forEach((el) => {
            el.style.setProperty("z-index", "1001", "important");
            el.style.setProperty("position", "absolute", "important");
            el.style.setProperty("top", "0px", "important");
            el.style.setProperty("left", "625px", "important");
            el.style.setProperty(
              "transform-origin",
              "625center bottompx",
              "important"
            );
          });
      }, 85);
    }
  }, [highlightDates]);

  const populateDate = (x) => {
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(x.getDate()).padStart(2, "0")}`;
  };

  const generateCalendar = (year) => {
    const calendar = [];

    // Loop through each month of the year
    for (let month = 0; month < 12; month++) {
      const daysInMonth = new Date(year, month + 1, 0).getDate(); // Get the number of days in the month

      // Loop through each day of the month
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dayObject = {
          date: `${year}-${String(month + 1).padStart(2, "0")}-${String(
            day
          ).padStart(2, "0")}`,
          month: month + 1, // month in 2 digits
          year: year,
          dateNo: day,
        };
        calendar.push(dayObject);
      }
    }

    return calendar;
  };

  const btncloseDatePicker = () => {
    valid_from(populateDate(new Date(dates)));
    monthsNo(cmonthsNo);
    openDatePicker(false);
  };

  useEffect(() => {
    if (isInvalid) {
      console.log("isInvalid");
    }
  }, [isInvalid]);

  const dateTemplate = (date) => {
    const match = highlightDates.find(
      (d) =>
        d.year === date.year && d.month === date.month && d.day === date.day
    );

    const isDisabled = match?.availability == 0;
    const handleClick = (e) => {
      if (isDisabled) {
        const dateObj = new Date(dates);
        setisInvalid(true);
        e.stopPropagation();
        e.preventDefault();
      } else {
        setisInvalid(false);
      }
    };

    const _available = {
      color: "#2C861D",
      bgcolor: "#E6F2E6",
    };
    const _notavailable = {
      color: "#F80114",
      bgcolor: "#FEF1F1",
    };

    return (
      <div
        onClick={handleClick}
        className={`w-8 h-8 flex items-center justify-center rounded-full`}
        style={{
          color: isDisabled ? _notavailable.color : _available.color,
          backgroundColor: isDisabled
            ? _notavailable.bgcolor
            : _available.bgcolor,
        }}
      >
        {date.day}
      </div>
    );
  };
  return (
    <div>
      <div className="card flex flex-wrap gap-4 p-fluid">
        <div className="flex-auto">
          <Label>Select date: </Label>
          <br />
          <div  className="card flex justify-content-center">
          <Calendar
            ref={calendarRef}
            value={dates}
            onChange={(e) => setDates(e.value as Date)}
            dateFormat="yy-mm-dd"
            dateTemplate={dateTemplate}
            className="max-w-[100%]"
            style={{
              borderRadius: "8px",
              border: "1px solid #9ca3af",
              padding: "5px 15px",
              fontSize: "16px",
            }}
          />
          </div>
        </div>
        <div className="flex-auto">
              <Label>No Month: </Label>
              <Select 
                // onValueChange={(value) => setMonthNo(parseInt(value))}
                onValueChange={(value) => setmonthsNo(parseInt(value))}
                >
                <SelectTrigger>
                  <SelectValue placeholder="--Select--" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Month</SelectItem>
                  <SelectItem value="2">2 Month</SelectItem>
                  <SelectItem value="3">3 Month</SelectItem>
                  <SelectItem value="6">6 Month</SelectItem>
                  <SelectItem value="7">7 Month</SelectItem>
                  <SelectItem value="8">8 Month</SelectItem>
                  <SelectItem value="9">9 Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
      </div>
      <div className="pt-3 flex items-center justify-center h-full">
          <Button
            onClick={() => btncloseDatePicker()}
            disabled={isInvalid || cmonthsNo <= 0}
          >
            Done
          </Button>
        </div>
    </div>
  );
};

export default CalendarPrime;
