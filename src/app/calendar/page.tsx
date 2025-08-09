import CalendarClient from "./CalendarClient";

export const dynamic = "force-dynamic";

export default function CalendarPage() {
  return (
    <div className="calendar-light" style={{ padding: "16px" }}>
      <h1 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "12px" }}>
        Appointments Calendar
      </h1>
      <CalendarClient />
    </div>
  );
}


