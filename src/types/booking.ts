export enum BookingStatus {
  Pending = 0,
  Confirmed = 1,
  Cancelled = 2,
  Completed = 3,
  NoShow = 4,
}

export interface Booking {
  id: number;
  patientName: string;
  phoneNumber: string;
  dateTime: string; // UTC ISO string
  status: BookingStatus;
  reasonForVisit: string | null;
  createdAt: string; // UTC ISO string
  updatedAt: string; // UTC ISO string
}

export const bookingStatusLabel: Record<BookingStatus, string> = {
  [BookingStatus.Pending]: "Pending",
  [BookingStatus.Confirmed]: "Confirmed",
  [BookingStatus.Cancelled]: "Cancelled",
  [BookingStatus.Completed]: "Completed",
  [BookingStatus.NoShow]: "No Show",
};

export const bookingStatusColor: Record<BookingStatus, string> = {
  [BookingStatus.Pending]: "#f59e0b", // amber
  [BookingStatus.Confirmed]: "#10b981", // green
  [BookingStatus.Cancelled]: "#9ca3af", // gray
  [BookingStatus.Completed]: "#3b82f6", // blue
  [BookingStatus.NoShow]: "#ef4444", // red
};


