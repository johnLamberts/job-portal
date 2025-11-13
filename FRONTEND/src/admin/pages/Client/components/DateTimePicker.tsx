'use client';
import { DateTimePicker, TimePicker } from "@/components/Datepicker/datepicker";
import React, { useState } from 'react';


const DatePickerAndTimeInput = () => {
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [time, setTime] = useState<Date | undefined>(undefined);

    return (
        <div className="flex flex-col gap-3 md:flex-row md:gap-10">
            <div className="w-72 space-y-2">
                <p>Date Picker</p>
                <DateTimePicker granularity="day" value={date} onChange={setDate} />
            </div>
        </div>
    );
};

export default DatePickerAndTimeInput;
