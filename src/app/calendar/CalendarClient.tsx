"use client";

import { useEffect, useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { EventContentArg } from "@fullcalendar/core";
import { Booking, BookingStatus, bookingStatusColor, bookingStatusLabel } from "@/types/booking";

type BookingEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  extendedProps: {
    phoneNumber: string;
    status: BookingStatus;
    reasonForVisit: string | null;
  };
  backgroundColor?: string;
  borderColor?: string;
};

type FetchState = {
  isLoading: boolean;
  error: string | null;
};

export default function CalendarClient() {
  const [events, setEvents] = useState<BookingEvent[]>([]);
  const [{ isLoading, error }, setFetchState] = useState<FetchState>({
    isLoading: true,
    error: null,
  });

  const apiBaseUrl = "https://dentistdemo-backend.onrender.com";

  useEffect(() => {
    let isCancelled = false;

    async function loadBookings() {
      if (!apiBaseUrl) {
        setFetchState({ isLoading: false, error: "API base URL is not configured (https://dentistdemo-backend.onrender.com)." });
        return;
      }

      setFetchState({ isLoading: true, error: null });
      try {
        const response = await fetch(`${apiBaseUrl}/api/bookings`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch bookings: ${response.status} ${response.statusText}`);
        }

        const data: Booking[] = await response.json();
        if (isCancelled) return;

        const mapped: BookingEvent[] = data.map((b) => {
          const startLocal = new Date(b.dateTime); // UTC ISO -> local by constructor
          const endLocal = new Date(startLocal.getTime() + 30 * 60 * 1000);
          const color = bookingStatusColor[b.status];

          return {
            id: b.id.toString(),
            title: b.patientName,
            start: startLocal,
            end: endLocal,
            extendedProps: {
              phoneNumber: b.phoneNumber,
              status: b.status,
              reasonForVisit: b.reasonForVisit,
            },
            backgroundColor: color,
            borderColor: color,
          };
        });

        setEvents(mapped);
        setFetchState({ isLoading: false, error: null });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        if (!isCancelled) setFetchState({ isLoading: false, error: message });
      }
    }

    loadBookings();
    return () => {
      isCancelled = true;
    };
  }, [apiBaseUrl]);

  const renderEventContent = (arg: EventContentArg) => {
    const status = arg.event.extendedProps["status"] as BookingStatus;
    const reason = arg.event.extendedProps["reasonForVisit"] as string | null;
    const statusText = bookingStatusLabel[status];

    const phone = arg.event.extendedProps["phoneNumber"] as string;
    const tooltip = `${statusText}${reason ? ` • ${reason}` : ""}${phone ? ` • ${phone}` : ""}`;

    return (
      <div title={tooltip} style={{ lineHeight: 1.2 }}>
        <div style={{ fontWeight: 600 }}>{arg.event.title}</div>
        {reason && (
          <div style={{ fontSize: 12, opacity: 0.9, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {reason}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.8 }}>
          {statusText}
          {phone ? ` • ${phone}` : ""}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return <div>Loading…</div>;
  }

  if (error) {
    return (
      <div style={{ color: "#b91c1c", background: "#fee2e2", padding: 12, borderRadius: 8 }}>
        Failed to load bookings: {error}
      </div>
    );
  }

  return (
    <div style={{ width: "100%", maxWidth: 1200 }}>
      <FullCalendar
        plugins={[timeGridPlugin, dayGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        headerToolbar={{ left: "prev,next today", center: "title", right: "timeGridDay,timeGridWeek,dayGridMonth" }}
        slotMinTime="09:00:00"
        slotMaxTime="17:00:00"
        nowIndicator
        allDaySlot={false}
        weekends
        selectable={false}
        editable={false}
        eventStartEditable={false}
        eventDurationEditable={false}
        selectMirror={false}
        eventOverlap
        events={events}
        eventContent={renderEventContent}
        eventTimeFormat={{ hour: "2-digit", minute: "2-digit", hour12: true }}
        height="auto"
        slotEventOverlap
        longPressDelay={999999} // effectively disable long-press selection on mobile
      />

      <Legend />
    </div>
  );
}

function Legend() {
  const items = useMemo(
    () => [
      { label: bookingStatusLabel[BookingStatus.Pending], color: bookingStatusColor[BookingStatus.Pending] },
      { label: bookingStatusLabel[BookingStatus.Confirmed], color: bookingStatusColor[BookingStatus.Confirmed] },
      { label: bookingStatusLabel[BookingStatus.Cancelled], color: bookingStatusColor[BookingStatus.Cancelled] },
      { label: bookingStatusLabel[BookingStatus.Completed], color: bookingStatusColor[BookingStatus.Completed] },
      { label: bookingStatusLabel[BookingStatus.NoShow], color: bookingStatusColor[BookingStatus.NoShow] },
    ],
    []
  );

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
      {items.map((item) => (
        <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 12,
              height: 12,
              background: item.color,
              border: `1px solid ${item.color}`,
              display: "inline-block",
              borderRadius: 2,
            }}
          />
          <span style={{ fontSize: 12 }}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}


