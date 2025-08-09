import BookingsClient from "./BookingsClient";

export const dynamic = "force-dynamic";

export default function BookingsPage() {
  return (
    <div className="calendar-light p-6 bg-white min-h-screen">
      <div className="flex items-center justify-center mb-4">
        <h1 className="text-xl font-semibold text-center text-black">Bookings</h1>
      </div>
      <BookingsClient />
    </div>
  );
}


