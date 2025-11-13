/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
		 100-00-01   1     2025.06.11     OFFSHORE-ARMAND 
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
  handleDateSelect: (startDate: Date, endDate: Date) => void;
};
const CalendarPrime = ({
  highlightDates,
  handleDateSelect
}: Props) => {
  const [dates, setDates] = useState<Date | undefined>(undefined);
  const calendarRef = useRef(null);
  const [monthNo, setMonthNo] = useState<number>(0);
  const [isInvalid, setisInvalid] = useState(false);
  useEffect(() => {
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
  }, [highlightDates]);

  // useEffect(() => {
  //   if(dates && monthNo > 0) {
  //     const _startDate = `${dates.getFullYear()}-${String((dates.getMonth() + 1)).padStart(2, "0")}-${String(
  //       dates.getDate()
  //     ).padStart(2, "0")}`;
  //     const date = new Date(_startDate);
  //     date.setMonth(date.getMonth() + monthNo);
  //     const _endDate = date.toISOString().split('T')[0]; // Format as 'YYYY-MM-DD'
  //     handleDateSelect(_startDate,_endDate);
  //   }
  //   console.log(dates,'------',monthNo);
    
  // }, [dates]);

  const dateTemplate = (date) => {
    const match = highlightDates.find(
      (d) =>
        d.year === date.year && d.month === (date.month + 1) && d.day === date.day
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

  const handleSelectMonth = (no : number) => {
    if(dates && no > 0) {
      const _startDate = `${dates.getFullYear()}-${String((dates.getMonth() + 1)).padStart(2, "0")}-${String(
        dates.getDate()
      ).padStart(2, "0")}`;
      const date = new Date(_startDate);
      date.setMonth(date.getMonth() + no);
      const _endDate = date.toISOString().split('T')[0]; // Format as 'YYYY-MM-DD'
      handleDateSelect(_startDate,_endDate);
    }
  } 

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
                onValueChange={(value) => handleSelectMonth(parseInt(value))}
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
    </div>
  );
};

export default CalendarPrime;
