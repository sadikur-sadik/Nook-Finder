'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { toast } from 'react-toastify';
import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import { 
  Coffee,
  MapPin,
  Clock,
  ArrowLeft,
  Globe,
  Loader2,
  Calendar,
  AlertTriangle,
  Download,
  Printer,
  FileImage,
  FileText,
  Search,
  Filter
} from "lucide-react";
import { theme as themeMap } from "@/agent/theme";
import { authClient } from "@/lib/auth-client";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import { TicketSkeleton } from '@/components/skeletons';

// Booking document interface
interface BookingDocument {
  _id: string;
  nookId: string;
  nookName: string;
  nookAddress: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  ownerId: string;
  ownerName: string;
  bookingDate: string;
  feesPaid: string;
  ticketCode: string;
  timezone: string;
  createdAt: string;
}

export const dynamic = 'force-dynamic';

function MyTicketsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const newId = searchParams.get('newId');

  const { data: session, isPending: authLoading } = authClient.useSession();

  // Tickets states
  const [bookings, setBookings] = useState<BookingDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Search & Filtering states
  const [searchTerm, setSearchTerm] = useState('');
  const [billingType, setBillingType] = useState('all');
  const [timeframe, setTimeframe] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Protect route and fetch bookings
  useEffect(() => {
    if (authLoading) return;
    
    if (!session) {
      toast.error("Please sign in to view your tickets.");
      router.push('/sign-in');
      return;
    }

    async function fetchMyTickets() {
      try {
        const headers: Record<string, string> = {};
        const tokenRes = await fetch('/api/auth/token').catch(() => null);
        const tokenData = tokenRes && tokenRes.ok ? await tokenRes.json().catch(() => null) : null;
        const token = tokenData?.token;
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const res = await fetch(`${process.env.BACKEND_URL}/api/bookings/my-tickets`, {
          method: "GET",
          headers,
          credentials: "include"
        });
        if (res.ok) {
          const data = await res.json();
          setBookings(data);
        } else {
          toast.error("Failed to load your booking tickets.");
        }
      } catch (err) {
        console.error("Fetch tickets error:", err);
        toast.error("Network error: Failed to connect to bookings backend.");
      } finally {
        setLoading(false);
      }
    }

    fetchMyTickets();
  }, [session, authLoading]);

  // PNG Image download trigger
  const downloadPNG = async (bookingId: string, ticketCode: string) => {
    const element = document.getElementById(`ticket-${bookingId}`);
    if (!element) return;
    
    setDownloadingId(bookingId);
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0b1329' // keep dark boarding pass theme background
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `NookFinder_Booking_${ticketCode}.png`;
      link.href = dataUrl;
      link.click();
      toast.success(`Ticket ${ticketCode} exported as PNG!`);
    } catch (err) {
      console.error("Export PNG error:", err);
      toast.error("Failed to export ticket as image.");
    } finally {
      setDownloadingId(null);
    }
  };

  // PDF Document download trigger (Export name: NookFinder_Booking_[Code].pdf)
  const downloadPDF = async (bookingId: string, ticketCode: string) => {
    const element = document.getElementById(`ticket-${bookingId}`);
    if (!element) return;

    setDownloadingId(bookingId);
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0b1329'
      });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`NookFinder_Booking_${ticketCode}.pdf`);
      toast.success(`Ticket ${ticketCode} exported as PDF!`);
    } catch (err) {
      console.error("Export PDF error:", err);
      toast.error("Failed to export ticket as PDF.");
    } finally {
      setDownloadingId(null);
    }
  };

  // Browser system print fallback
  const handlePrint = (bookingId: string) => {
    const element = document.getElementById(`ticket-${bookingId}`);
    if (!element) return;

    element.classList.add('print-ticket');
    window.print();
    element.classList.remove('print-ticket');
  };

  // Filtering Logic
  const filteredBookings = bookings.filter((booking) => {
    // 1. Real-time Search check
    const matchesSearch = 
      (booking.nookName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (booking.nookAddress || '').toLowerCase().includes(searchTerm.toLowerCase());
      
    // 2. Billing Type check
    const isFree = (booking.feesPaid || '').toLowerCase().includes('free') || booking.feesPaid === '';
    const matchesBilling = 
      billingType === 'all' ? true :
      billingType === 'free' ? isFree :
      !isFree; // Paid
      
    // 3. Timeframe check (evaluated relative to current date)
    const todayStr = new Date().toISOString().split('T')[0];
    const isUpcoming = (booking.bookingDate || '') >= todayStr;
    const matchesTimeframe = 
      timeframe === 'all' ? true :
      timeframe === 'upcoming' ? isUpcoming :
      !isUpcoming; // Past
      
    return matchesSearch && matchesBilling && matchesTimeframe;
  });

  // Sorting Logic
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt || b.bookingDate).getTime() - new Date(a.createdAt || a.bookingDate).getTime();
    }
    if (sortBy === 'oldest') {
      return new Date(a.createdAt || a.bookingDate).getTime() - new Date(b.createdAt || b.bookingDate).getTime();
    }
    if (sortBy === 'name') {
      return (a.nookName || '').localeCompare(b.nookName || '');
    }
    return 0;
  });

  // Animation variants
  const listContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardItemVariants = {
    hidden: { opacity: 0, y: 25 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <div className={`min-h-screen ${themeMap.background} ${themeMap.text} transition-colors duration-200 flex flex-col justify-between`}>
      
      {/* Print media query native style overrides fallback */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .print-ticket, .print-ticket * {
            visibility: visible;
          }
          .print-ticket {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            box-shadow: none !important;
            border: 2px solid #000 !important;
            background: #000000 !important;
            color: #ffffff !important;
          }
        }
      `}} />

      {/* Shared Navigation Navbar */}
      <Navbar />

      {/* Main Body */}
      <main className="flex-grow max-w-4xl w-full mx-auto px-6 py-10 space-y-6">
        
        {/* Title and details */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              My Booked Tickets
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage, search, and download secure passes for your booked workspaces.
            </p>
          </div>
          
          <Link 
            href="/nooks"
            className="inline-flex items-center gap-1 text-xs font-bold text-teal-705 dark:text-teal-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Browse Workspaces
          </Link>
        </div>

        {/* Sticky Controls Panel (Glassmorphism design) */}
        <div className={`sticky top-16 z-30 p-4 rounded-2xl border ${themeMap.border} ${themeMap.glassNavbar} shadow-sm backdrop-blur-md grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4`}>
          
          {/* Search bar input */}
          <div className="space-y-1 relative">
            <label htmlFor="search" className="text-[9px] uppercase font-extrabold tracking-widest text-slate-400 block">
              Search Pass
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input
                id="search"
                type="text"
                placeholder="Search name or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500 font-bold"
              />
            </div>
          </div>

          {/* Billing filter */}
          <div className="space-y-1">
            <label htmlFor="billing" className="text-[9px] uppercase font-extrabold tracking-widest text-slate-400 block">
              Workspace Billing
            </label>
            <select
              id="billing"
              value={billingType}
              onChange={(e) => setBillingType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-500 font-bold"
            >
              <option value="all" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">All Passes</option>
              <option value="free" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Free Workspaces</option>
              <option value="paid" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Paid Passes</option>
            </select>
          </div>

          {/* Timeframe filter */}
          <div className="space-y-1">
            <label htmlFor="timeframe" className="text-[9px] uppercase font-extrabold tracking-widest text-slate-400 block">
              Reservation Date
            </label>
            <select
              id="timeframe"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-500 font-bold"
            >
              <option value="all" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">All Timeframes</option>
              <option value="upcoming" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Upcoming Bookings</option>
              <option value="past" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Past Bookings</option>
            </select>
          </div>

          {/* Sorting controls */}
          <div className="space-y-1">
            <label htmlFor="sort" className="text-[9px] uppercase font-extrabold tracking-widest text-slate-400 block">
              Sort By
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-500 font-bold"
            >
              <option value="newest" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Reserved: Newest</option>
              <option value="oldest" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Reserved: Oldest</option>
              <option value="name" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Nook Name (A-Z)</option>
            </select>
          </div>

        </div>

        {/* Loading placeholder cards */}
        {loading && <TicketSkeleton />}

        {/* Empty filter results state */}
        {!loading && sortedBookings.length === 0 && (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-850 p-12 text-center flex flex-col items-center justify-center space-y-4">
            <div className="p-3 bg-teal-500/10 rounded-full text-teal-650 dark:text-teal-400">
              <Filter className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-850 dark:text-white">No matching passes found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              We couldn't find any reserved passes matching your active filters. Try clearing filters or searching for another term.
            </p>
          </div>
        )}

        {/* Bookings Presentation Grid (Staggered slide-up entry) */}
        {!loading && sortedBookings.length > 0 && (
          <motion.div
            variants={listContainerVariants}
            initial="hidden"
            animate="show"
            className="space-y-8"
          >
            {sortedBookings.map((booking) => {
              const isNew = booking._id === newId;
              
              return (
                <motion.div
                  key={booking._id}
                  variants={cardItemVariants}
                  className="space-y-4"
                >
                  {/* Visual boarding pass card element */}
                  <div
                    id={`ticket-${booking._id}`}
                    className={`rounded-3xl border relative overflow-hidden flex flex-col md:flex-row transition-all ${
                      isNew 
                        ? 'border-teal-500 dark:border-teal-400 ring-4 ring-teal-500/15 shadow-teal-500/10' 
                        : 'border-slate-200 dark:border-slate-800'
                    } bg-[#0b1329] text-white shadow-lg`}
                  >
                    
                    {/* Left Portion (Main Pass) */}
                    <div className="flex-1 p-6 space-y-6">
                      {/* Brand header */}
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex items-center gap-1.5 text-teal-400 font-bold text-xs uppercase tracking-widest">
                          <Coffee className="w-4 h-4" />
                          <span>Productivity Pass</span>
                        </div>
                        
                        {/* Status badges */}
                        <div className="flex gap-2">
                          {isNew && (
                            <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest bg-teal-500 text-slate-950 animate-pulse">
                              Newly Booked
                            </span>
                          )}
                          <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest border ${
                            new Date(booking.bookingDate).toISOString().split('T')[0] >= new Date().toISOString().split('T')[0]
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                              : 'bg-slate-700/30 border-slate-700/50 text-slate-400'
                          }`}>
                            {new Date(booking.bookingDate).toISOString().split('T')[0] >= new Date().toISOString().split('T')[0]
                              ? 'Active Pass'
                              : 'Expired Pass'
                            }
                          </span>
                        </div>
                      </div>

                      {/* Workspace Header */}
                      <div className="space-y-1">
                        <h2 className="text-xl font-extrabold text-white tracking-tight leading-none">
                          {booking.nookName}
                        </h2>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{booking.nookAddress}</span>
                        </div>
                      </div>

                      {/* Metadata fields protected with optional chaining */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-4 border-t border-slate-800">
                        <div>
                          <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400 block mb-0.5">Worker Name</span>
                          <span className="font-bold text-slate-200">{booking.buyerName}</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400 block mb-0.5">Booking Date</span>
                          <span className="font-bold text-slate-200">{booking.bookingDate}</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400 block mb-0.5">Timezone</span>
                          <span className="font-bold text-slate-200">{booking.timezone}</span>
                        </div>
                        <div>
                          <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400 block mb-0.5">Pass Pricing</span>
                          <span className="font-bold text-teal-400">{booking.feesPaid || 'Free'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Dashed vertical dividing stub */}
                    <div className="hidden md:block w-px border-l-2 border-dashed border-teal-500/20 my-6" />

                    {/* Right Portion (Tear-off Stub) */}
                    <div className="md:w-64 p-6 bg-slate-950/40 relative flex flex-col justify-between gap-6 border-t md:border-t-0 border-slate-800 border-dashed">
                      
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400 block">Tear Stub</span>
                        <span className="text-xs font-bold text-slate-200 truncate block">{booking.buyerName}</span>
                      </div>

                      <div>
                        <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400 block mb-0.5">Booking Reference</span>
                        <span className="text-sm font-extrabold text-teal-400 tracking-wider font-mono">{booking.ticketCode}</span>
                      </div>

                      {/* Barcode elements */}
                      <div className="relative h-12 w-full bg-slate-950 border border-slate-800 rounded-lg overflow-hidden flex items-center justify-center p-2">
                        <div className="flex gap-0.5 h-full w-full justify-between items-stretch opacity-80">
                          <div className="w-[1.5px] bg-slate-300" />
                          <div className="w-[3px] bg-slate-300" />
                          <div className="w-[1.5px] bg-slate-300" />
                          <div className="w-[4px] bg-slate-300" />
                          <div className="w-[1px] bg-slate-300" />
                          <div className="w-[3.5px] bg-slate-300" />
                          <div className="w-[1.5px] bg-slate-300" />
                          <div className="w-[5px] bg-slate-300" />
                          <div className="w-[1px] bg-slate-300" />
                          <div className="w-[3px] bg-slate-300" />
                          <div className="w-[1.5px] bg-slate-300" />
                          <div className="w-[4.5px] bg-slate-300" />
                          <div className="w-[1.5px] bg-slate-300" />
                          <div className="w-[3.5px] bg-slate-300" />
                          <div className="w-[1px] bg-slate-300" />
                          <div className="w-[4px] bg-slate-300" />
                          <div className="w-[1.5px] bg-slate-300" />
                          <div className="w-[3px] bg-slate-300" />
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Export buttons with loading feedback */}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      disabled={downloadingId !== null}
                      onClick={() => downloadPNG(booking._id, booking.ticketCode)}
                      className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900 ${
                        downloadingId === booking._id ? "opacity-50 animate-pulse" : ""
                      }`}
                    >
                      {downloadingId === booking._id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileImage className="w-3.5 h-3.5" />
                      )}
                      Download Image (PNG)
                    </button>
                    
                    <button
                      disabled={downloadingId !== null}
                      onClick={() => downloadPDF(booking._id, booking.ticketCode)}
                      className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900 ${
                        downloadingId === booking._id ? "opacity-50 animate-pulse" : ""
                      }`}
                    >
                      {downloadingId === booking._id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileText className="w-3.5 h-3.5" />
                      )}
                      Download PDF
                    </button>

                    <button
                      onClick={() => handlePrint(booking._id)}
                      className="px-4 py-2 border rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Pass
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

      </main>

      {/* Global Footer */}
      <Footer />

    </div>
  );
}

export default function MyTicketsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-teal-700 dark:text-teal-400 font-bold">Loading booking tickets...</div>
      </div>
    }>
      <MyTicketsContent />
    </Suspense>
  );
}
