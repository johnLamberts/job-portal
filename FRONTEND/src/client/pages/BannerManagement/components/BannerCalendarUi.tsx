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
import React, { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction"; // For drag and drop, date click
// import BookingConfirmationDialog from "./ui/BookingConfirmationDialog";
interface CalendarEvent {
  id : number;
  title: string;
  start: string;
  end: string;
  allDay : boolean;
  color: string;
}
interface BannerCalendarUiProps {
  onDateSelect: (startDate: Date, endDate: Date) => void;
  events : CalendarEvent[]
}



const BannerCalendarUi: React.FC<BannerCalendarUiProps> = ({
  onDateSelect,
  events
}) => {
  //const [events, setEvents] = useState<CalendarEvent[]>([]);

  const [isConfirmed, setIsConfirmed] = useState(false);

  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState(false);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const handleDateSelect = (selectInfo: any) => {
    onDateSelect(selectInfo.startStr);
    //alert(selectInfo.startStr)
    setSelectedDate(selectInfo.startStr);
    setIsConfirmationDialogOpen(true);

    if (isConfirmed) {
      let calendarApi = selectInfo.view.calendar;

      calendarApi.unselect();

      setEvents([
        ...events,
        {
          id: String(events.length + 1),
          title: "Reserved Ad Slot",
          start: selectInfo.startStr,
          end: selectInfo.endStr,
        },
      ]);
    }
  };
  const renderEventContent = (eventInfo) => (
    <div style={{
      // backgroundColor: "red",
      color: "black",
      padding: "4px",
      borderRadius: "4px",
    }}>
      {eventInfo.event.title}
    </div>
  );
  const eventStyleGetter = (event) => {
    const backgroundColor = event.color || "blue";
    return {
      style: {
        backgroundColor,
        color: "black", // Text color
        borderRadius: "5px",
        opacity: 0.9,
      },
    };
  };
  return (
    <div className="w-full ">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth",
        }}
        initialView="dayGridMonth"
        height="auto"
        selectable={true}
        editable={true}
        events={events}
        eventContent={renderEventContent}
        select={handleDateSelect}
        eventPropGetter={eventStyleGetter}
      />

      {/* <BookingConfirmationDialog
        isOpen={isConfirmationDialogOpen}
        onOpenChange={setIsConfirmationDialogOpen}
        onConfirm={() => {
          setIsConfirmed(true);
          setIsConfirmationDialogOpen(false);
        }}
        selectedDate={selectedDate}
      /> */}
    </div>
  );
};

export default BannerCalendarUi;
