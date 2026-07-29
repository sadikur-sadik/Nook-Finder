import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "My Booking Tickets",
  description: "View and download your booked workspace voucher passes."
};

export default function MyTicketsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
