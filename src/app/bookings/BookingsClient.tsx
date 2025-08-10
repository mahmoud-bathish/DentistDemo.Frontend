"use client";

import { useEffect, useMemo, useState } from "react";
import { Booking, BookingStatus, bookingStatusLabel } from "@/types/booking";

type Row = {
  id: number;
  patientName: string;
  phoneNumber: string;
  status: BookingStatus;
  reasonForVisit: string | null;
  startUtc: string;
  endUtc: string;
  createdAtLocal: Date;
};

export default function BookingsClient() {
  const [rows, setRows] = useState<Row[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const apiBaseUrl = "https://dentistdemo-backend.onrender.com";

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!apiBaseUrl) {
        setIsLoading(false);
        setError("API base URL is not configured (https://dentistdemo-backend.onrender.com).");
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`${apiBaseUrl}/api/bookings`, { cache: "no-store" });
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
        const data: Booking[] = await res.json();
        if (cancelled) return;
        const mapped: Row[] = data.map((b) => {
          const startUtc = b.dateTime;
          const endUtc = new Date(new Date(b.dateTime).getTime() + 30 * 60 * 1000).toISOString();
          const createdAtLocal = new Date(b.createdAt);
          return {
            id: b.id,
            patientName: b.patientName,
            phoneNumber: b.phoneNumber,
            status: b.status,
            reasonForVisit: b.reasonForVisit,
            startUtc,
            endUtc,
            createdAtLocal,
          };
        });
        setRows(mapped);
      } catch (err: any) {
        setError(err?.message || "Failed to fetch bookings");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [apiBaseUrl]);

  if (isLoading) {
    return <div>Loading…</div>;
  }
  if (error) {
    return (
      <div className="text-red-700 bg-red-100 rounded-md px-3 py-2">Error loading bookings: {error}</div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Patient Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-700">#{r.id}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{r.patientName}</td>
                <td className="px-4 py-3 text-gray-700">{r.phoneNumber}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={r.status} />
                </td>
                <td className="px-4 py-3 text-gray-700">{formatDateUtc(r.startUtc)}</td>
                <td className="px-4 py-3 text-gray-700">{formatTimeRangeUtc(r.startUtc, r.endUtc)}</td>
                <td className="px-4 py-3 text-gray-700">{r.reasonForVisit || "—"}</td>
                <td className="px-4 py-3 text-gray-700">{formatDateTime(r.createdAtLocal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 text-sm text-gray-500 border-t border-gray-200">Total Bookings: {rows.length}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const label = bookingStatusLabel[status];
  const style = getStatusStyle(status);
  return (
    <span
      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
      style={{ color: style.fg, background: style.bg, border: `1px solid ${style.border}` }}
    >
      {label}
    </span>
  );
}

function getStatusStyle(status: BookingStatus) {
  switch (status) {
    case BookingStatus.Pending:
      return { bg: "#FFFBEB", border: "#F59E0B", fg: "#92400E" };
    case BookingStatus.Confirmed:
      return { bg: "#ECFDF5", border: "#10B981", fg: "#065F46" };
    case BookingStatus.Cancelled:
      return { bg: "#F3F4F6", border: "#9CA3AF", fg: "#374151" };
    case BookingStatus.Completed:
      return { bg: "#EFF6FF", border: "#3B82F6", fg: "#1E40AF" };
    case BookingStatus.NoShow:
      return { bg: "#FEF2F2", border: "#EF4444", fg: "#7F1D1D" };
    default:
      return { bg: "#F3F4F6", border: "#9CA3AF", fg: "#374151" };
  }
}

function two(n: number) {
  return n.toString().padStart(2, "0");
}

function formatDateUtc(utcString: string) {
  // Parse UTC string and format date without timezone conversion
  const year = utcString.substring(0, 4);
  const month = utcString.substring(5, 7);
  const day = utcString.substring(8, 10);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${monthNames[parseInt(month) - 1]} ${parseInt(day)}, ${year}`;
}

function formatTimeRangeUtc(startUtc: string, endUtc: string) {
  // Parse UTC time strings and format as 12-hour time without timezone conversion
  const startHour = parseInt(startUtc.substring(11, 13));
  const startMinute = startUtc.substring(14, 16);
  const endHour = parseInt(endUtc.substring(11, 13));
  const endMinute = endUtc.substring(14, 16);
  
  const startPeriod = startHour >= 12 ? 'PM' : 'AM';
  const endPeriod = endHour >= 12 ? 'PM' : 'AM';
  
  const startHour12 = startHour === 0 ? 12 : startHour > 12 ? startHour - 12 : startHour;
  const endHour12 = endHour === 0 ? 12 : endHour > 12 ? endHour - 12 : endHour;
  
  return `${startHour12}:${startMinute} ${startPeriod} – ${endHour12}:${endMinute} ${endPeriod}`;
}

function formatDateTime(d: Date) {
  const date = d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  const time = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  return `${date}, ${time}`;
}


