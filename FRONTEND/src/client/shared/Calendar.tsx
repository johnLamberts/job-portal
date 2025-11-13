import React, { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction"; // For drag and drop, date click
// import BookingConfirmationDialog from "./ui/BookingConfirmationDialog";
interface BannerAdCalendarProps {
  onDateSelect: (startDate: Date, endDate: Date) => void;
}
const BannerAdCalendar: React.FC<BannerAdCalendarProps> = ({
  onDateSelect,
}) => {
  const [events, setEvents] = useState([
    {
      id: "1",
      title: "Reserved Ad Slot",
      start: "2024-11-01T10:00:00",
      end: "2024-11-07T14:00:00",
    },
    {
      id: "2",
      title: "Reserved Ad Slot",
      start: "2024-11-09T10:00:00",
      end: "2024-11-15T14:00:00",
    },
    // {
    //   id: "3",
    //   title: "Reserved Ad Slot",
    //   start: "2024-11-19T10:00:00",
    //   end: "2024-11-10T14:00:00",
    // },
  ]);

  const [isConfirmed, setIsConfirmed] = useState(false);

  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState(false);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const handleDateSelect = (selectInfo: any) => {
    onDateSelect(selectInfo.startStr, selectInfo.endStr);
    setSelectedDate(selectInfo.startStr);
    setIsConfirmationDialogOpen(true);
    // let title = prompt("Enter title for reservation:");

    if (isConfirmed) {
      let calendarApi = selectInfo.view.calendar;

      calendarApi.unselect(); // Clear selection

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
        eventContent={(eventInfo) => (
          <div
            style={{
              backgroundColor: "red", // Custom red background
              color: "white", // Text color
              padding: "4px",
              borderRadius: "4px",
            }}
          >
            {eventInfo.event.title}
          </div>
        )}
        select={handleDateSelect}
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

export default BannerAdCalendar;
