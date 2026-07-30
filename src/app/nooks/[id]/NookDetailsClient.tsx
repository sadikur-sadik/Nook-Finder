'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';
import { 
  Wifi,
  Zap,
  Volume2,
  MapPin,
  Clock,
  ArrowLeft,
  Globe,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Building,
  Utensils,
  X
} from "lucide-react";
import { useTheme } from '@/app/providers';
import { theme as themeMap } from "@/agent/theme";
import { authClient } from "@/lib/auth-client";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import { NookDetailsSkeleton } from '@/components/skeletons';

interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface NookDocument {
  _id: string;
  name: string;
  type: string;
  address: string;
  noiseLevel: string;
  outletDensity: string;
  wifiSpeed: number;
  openingTime: string;
  closingTime: string;
  foodAvailable: boolean;
  vibe: string;
  description: string;
  imageUrl: string;
  timezone: string;
  fees?: {
    type: "none" | "hourly" | "daily" | "weekly" | "monthly";
    amount?: number;
    currency?: string;
  };
  userId: string;
  userName: string;
  userEmail: string;
  createdAt: string;
  rating?: number;
}

interface NookDetailsClientProps {
  id: string;
  initialNook: NookDocument | null;
  initialError: string | null;
}

export default function NookDetailsClient({ id, initialNook, initialError }: NookDetailsClientProps) {
  const { theme } = useTheme();
  const { data: session } = authClient.useSession();
  const router = useRouter();

  const [nook, setNook] = useState<NookDocument | null>(initialNook);
  const [loading, setLoading] = useState<boolean>(!initialNook && !initialError);
  const [error, setError] = useState<string | null>(initialError);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Mock Reviews matching user specifications
  const mockReviews: Review[] = [
    {
      id: "r1",
      author: "Alex Rivers",
      rating: 5,
      comment: "Super quiet workspace. The wifi was blazing fast and there was an outlet at every single chair. Highly recommended for coding sessions!",
      date: "July 24, 2026"
    },
    {
      id: "r2",
      author: "Samantha Chen",
      rating: 4,
      comment: "Really nice vibe and great lighting. It gets a bit busy around 2 PM but the noise level remains very manageable. Solid coffee selection nearby too.",
      date: "July 18, 2026"
    }
  ];

  // Fetch Nook details on mount/update if initial data wasn't provided or changed
  useEffect(() => {
    if (initialNook || initialError) {
      setNook(initialNook);
      setError(initialError);
      setLoading(false);
      return;
    }

    async function fetchNookDetails() {
      if (!id) return;
      
      const hex24Regex = /^[0-9a-fA-F]{24}$/;
      if (!hex24Regex.test(id)) {
        setError("Invalid workspace ID structure.");
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(`${process.env.BACKEND_URL}/api/nooks/${id}`);
        if (res.status === 404) {
          setError("Workspace not found. It may have been deleted.");
        } else if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          setError(errData.error || "Failed to retrieve nook details.");
        } else {
          const data = await res.json();
          setNook(data);
        }
      } catch (err) {
        console.error("Fetch details error:", err);
        setError("Network error: Could not connect to backend server.");
      } finally {
        setLoading(false);
      }
    }

    fetchNookDetails();
  }, [id, initialNook, initialError]);

  // Handle Book Place Submission
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      toast.error("Please sign in to reserve a workspace pass.");
      router.push('/sign-in');
      return;
    }

    if (!bookingDate) {
      toast.warn("Please select a reservation date.");
      return;
    }

    setIsSubmittingBooking(true);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json"
      };

      const tokenRes = await fetch('/api/auth/token').catch(() => null);
      const tokenData = tokenRes && tokenRes.ok ? await tokenRes.json().catch(() => null) : null;
      const token = tokenData?.token;
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${process.env.BACKEND_URL}/api/bookings`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          nookId: id,
          bookingDate,
          feesPaid: pricingText,
          timezone: nook?.timezone || "UTC"
        }),
        credentials: "include"
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(`Booking successful! Ticket code generated.`);
        setBookingDate('');
        setBookingNotes('');
        setBookingModalOpen(false);
        router.push(`/bookings/my-tickets?newId=${data.bookingId}`);
      } else {
        toast.error(data.error || "Failed to finalize reservation.");
      }
    } catch (err) {
      console.error("Booking error:", err);
      toast.error("Network error: Failed to submit booking pass reservation.");
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  // Dynamic pricing calculations (Defensively handled)
  const hasFees = nook?.fees && nook.fees.type && nook.fees.type !== "none";
  let pricingText = "Free Workspace";
  if (hasFees && nook?.fees) {
    const amount = nook.fees.amount ?? 0;
    const currency = nook.fees.currency ? nook.fees.currency.toUpperCase() : "USD";
    const typeLabel = nook.fees.type === "hourly" ? "Hourly Pass"
                    : nook.fees.type === "daily" ? "Daily Pass"
                    : nook.fees.type === "weekly" ? "Weekly Pass"
                    : nook.fees.type === "monthly" ? "Monthly Pass"
                    : `${nook.fees.type} Pass`;
    pricingText = `$${amount.toFixed(2)} ${currency} / ${typeLabel}`;
  }

  return (
    <div className={`min-h-screen ${themeMap.background} ${themeMap.text} transition-colors duration-200 flex flex-col justify-between`}>
      
      {/* Shared Navigation Navbar */}
      <Navbar />

      {/* Page Body */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-8">
        
        {/* Back navigation */}
        <div className="mb-6">
          <Link 
            href="/nooks"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            Back to All Workspaces
          </Link>
        </div>

        {/* Fetching Skeleton Loaders */}
        {loading && <NookDetailsSkeleton />}

        {/* Error Fallback Panel */}
        {!loading && error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl border border-red-500/20 bg-red-50/5 dark:bg-red-955/5 p-8 flex flex-col items-center justify-center text-center space-y-4 max-w-xl mx-auto my-12`}
          >
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full text-red-700 dark:text-red-400">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Request Unsuccessful</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {error}
            </p>
            <Link
              href="/nooks"
              className={`px-5 py-2.5 rounded-xl text-white font-bold text-xs shadow-md transition-colors ${themeMap.primaryBg} ${themeMap.primaryBgHover}`}
            >
              Return to Catalog
            </Link>
          </motion.div>
        )}

        {/* Complete Details Presentation */}
        {!loading && !error && nook && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Main Specifications */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Media Gallery */}
              <div className="rounded-2xl w-full aspect-video md:aspect-[21/9] object-cover border border-slate-200 dark:border-slate-850 overflow-hidden relative shadow-sm">
                <img 
                  src={nook.imageUrl || "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=600&auto=format&fit=crop"} 
                  alt={nook.name} 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Title & Classification Tags */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {nook.name}
                  </h1>
                  
                  {/* Rating indicator */}
                  <div className="px-3 py-1 rounded-full text-xs font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 flex items-center gap-1">
                    ★ {nook.rating || 4.8}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-teal-700/10 dark:bg-teal-400/10 text-teal-700 dark:text-teal-400 uppercase tracking-wider border border-teal-500/15">
                    {nook.type}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{nook.address}</span>
                  </span>
                </div>
              </div>

              {/* Telemetry Specification Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Spec 1: Wifi */}
                <div className={`p-4 rounded-2xl border ${themeMap.border} ${themeMap.surface} flex items-start gap-3 shadow-sm`}>
                  <div className="p-2 bg-teal-500/10 dark:bg-teal-400/10 rounded-xl text-teal-700 dark:text-teal-400">
                    <Wifi className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 block">Internet Speed</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">⚡ {nook.wifiSpeed} Mbps Speedtest</span>
                  </div>
                </div>

                {/* Spec 2: Outlets */}
                <div className={`p-4 rounded-2xl border ${themeMap.border} ${themeMap.surface} flex items-start gap-3 shadow-sm`}>
                  <div className="p-2 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-450">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 block">Power Sockets</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">🔌 Outlets: {nook.outletDensity}</span>
                  </div>
                </div>

                {/* Spec 3: Noise Level */}
                <div className={`p-4 rounded-2xl border ${themeMap.border} ${themeMap.surface} flex items-start gap-3 shadow-sm`}>
                  <div className="p-2 bg-blue-500/10 rounded-xl text-blue-600 dark:text-blue-450">
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 block">Noise Environment</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">🤫 Noise Rating: {nook.noiseLevel}</span>
                  </div>
                </div>

                {/* Spec 4: Food / Amenities */}
                <div className={`p-4 rounded-2xl border ${themeMap.border} ${themeMap.surface} flex items-start gap-3 shadow-sm`}>
                  <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-450">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 block">Amenities</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {nook.foodAvailable ? "☕ On-site café / food available" : "🙅 No direct on-site food"}
                    </span>
                  </div>
                </div>

              </div>

              {/* Vibe & Description block */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
                    The Vibe
                  </h3>
                  <p className="text-sm font-semibold italic text-teal-700 dark:text-teal-400">
                    "{nook.vibe}"
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-800 dark:text-slate-100">
                    Workspace Overview
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                    {nook.description}
                  </p>
                </div>
              </div>

              {/* Seating Comfort & Host Details */}
              <div className={`p-5 rounded-2xl border ${themeMap.border} ${themeMap.surface} space-y-4`}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  <Building className="w-4 h-4" />
                  <span>Hosted & Registered By</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-500/10 flex items-center justify-center font-bold text-teal-705 dark:text-teal-400">
                    {(nook.userName || 'H').substring(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-sm font-bold block text-slate-800 dark:text-slate-100">
                      {nook.userName || 'Independent Host'}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      Contact: {nook.userEmail || 'nookfinder-community@google.com'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Mock Reviews matching user specs */}
              <div className="space-y-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                  Worker Telemetry & Reviews ({mockReviews.length})
                </h3>
                
                <div className="space-y-4">
                  {mockReviews.map((rev) => (
                    <div key={rev.id} className={`p-4 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 space-y-2`}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{rev.author}</span>
                        <span className="text-slate-405">{rev.date}</span>
                      </div>
                      <div className="flex items-center text-amber-500 text-xs">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <span key={i}>★</span>
                        ))}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-350 leading-relaxed font-medium">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: Sticky Reservation Card */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              <div className={`rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850 p-6 shadow-sm`}>
                
                {/* Dynamic pricing display */}
                <div className="pb-4 border-b border-slate-100 dark:border-slate-800/60">
                  <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 block mb-1">
                    Pricing Model
                  </span>
                  <div className="text-xl font-extrabold text-teal-700 dark:text-teal-400">
                    {pricingText}
                  </div>
                </div>

                {/* Operational Details */}
                <div className="py-4 space-y-3 text-xs font-semibold text-slate-600 dark:text-slate-350">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>Hours: {nook.openingTime} - {nook.closingTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-slate-400" />
                    <span>Timezone: {nook.timezone || "UTC"}</span>
                  </div>
                </div>

                {/* "Book Place" Button */}
                <motion.button
                  onClick={() => setBookingModalOpen(true)}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className={`w-full py-3.5 px-4 rounded-xl font-extrabold text-sm shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                    theme === 'dark'
                      ? 'bg-emerald-400 hover:bg-emerald-500 text-slate-950 shadow-emerald-400/10'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-700/10'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Book Place / Secure Pass
                </motion.button>

                <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 mt-3 font-semibold leading-relaxed">
                  Generated pass permits desk validation and Wi-Fi code retrieval.
                </p>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* global footer */}
      <Footer />

      {/* Interactive Booking Overlay (Confirmation Modal) */}
      <AnimatePresence>
        {bookingModalOpen && nook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Modal Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBookingModalOpen(false)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
            />

            {/* Modal Window Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`relative w-full max-w-md rounded-3xl border ${themeMap.border} ${themeMap.surface} p-6 shadow-2xl z-10 space-y-6 overflow-hidden`}
            >
              
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Secure Workspace Reservation
                  </h3>
                </div>
                <button 
                  onClick={() => setBookingModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Host & Workspace Info */}
              <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-xs">
                  <span className="text-slate-405 block font-bold">WORKSPACE</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">{nook.name}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-200/55 dark:border-slate-800/40">
                  <div>
                    <span className="text-slate-405 block font-bold">PRICING PASS</span>
                    <span className="font-extrabold text-teal-700 dark:text-teal-400">{pricingText}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 block font-bold">TIMEZONE</span>
                    <span className="font-extrabold text-slate-800 dark:text-slate-200">{nook.timezone}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200/55 dark:border-slate-800/40 text-xs">
                  <span className="text-slate-405 block font-bold">REGISTERED HOST</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{nook.userName || 'Community Host'}</span>
                </div>
              </div>

              {/* Interactive Booking form */}
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="bookingDate" className="text-[10px] uppercase tracking-widest font-extrabold text-slate-550 dark:text-slate-400 block">
                    Choose Date
                  </label>
                  <input
                    id="bookingDate"
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500 font-bold text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bookingNotes" className="text-[10px] uppercase tracking-widest font-extrabold text-slate-550 dark:text-slate-400 block">
                    Special Notes / Host Memo
                  </label>
                  <textarea
                    id="bookingNotes"
                    placeholder="E.g., Require power outlet access, arriving early..."
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    rows={2}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 placeholder-slate-450 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium text-xs resize-none"
                  />
                </div>

                <div className="pt-2">
                  <motion.button
                    type="submit"
                    disabled={isSubmittingBooking}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                      theme === 'dark'
                        ? 'bg-emerald-400 hover:bg-emerald-500 text-slate-950'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    } disabled:opacity-50`}
                  >
                    {isSubmittingBooking ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Generating booking pass...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Confirm Pass Reservation
                      </>
                    )}
                  </motion.button>
                </div>
              </form>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
