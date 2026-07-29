'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, Variants } from 'motion/react';
import { 
  Search,
  Wifi,
  Zap,
  Volume2,
  Globe,
  MapPin,
  SlidersHorizontal,
  ArrowRight,
  Inbox,
  Clock
} from "lucide-react";
import { theme as themeMap } from "@/agent/theme";
import { authClient } from "@/lib/auth-client";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import { NookCardSkeleton } from '@/components/skeletons';

// Interfaces mapped from backend schema
interface FeeConfiguration {
  type: "none" | "hourly" | "daily" | "weekly" | "monthly";
  amount?: number;
  currency?: string;
}

interface NookDocument {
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
  fees?: FeeConfiguration;
  userId: string;
  userName: string;
  userEmail: string;
  createdAt: string;
  rating?: number;
}

export default function NooksDirectoryPage() {
  const { data: session } = authClient.useSession();
  
  // Search, Filter & Sort states
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [noiseLevel, setNoiseLevel] = useState<string>("all");
  const [outletDensity, setOutletDensity] = useState<string>("all");
  const [sortOption, setSortOption] = useState<string>("newest"); // "newest", "opening-asc", "opening-desc"
  const [sortBy, setSortBy] = useState<string>("none");

  // Data fetching states
  const [nooks, setNooks] = useState<NookDocument[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchInput]);

  // Fetch nooks from Next.js backend API handler
  useEffect(() => {
    const fetchNooks = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch.trim()) {
          params.append("search", debouncedSearch.trim());
        }
        if (noiseLevel !== "all") {
          params.append("noiseLevel", noiseLevel);
        }
        if (outletDensity !== "all") {
          params.append("outletDensity", outletDensity);
        }

        // Map sorting option to API params
        if (sortOption === "opening-asc") {
          params.append("sortBy", "openingTime");
          params.append("sortOrder", "asc");
        } else if (sortOption === "opening-desc") {
          params.append("sortBy", "openingTime");
          params.append("sortOrder", "desc");
        } else if (sortOption === "newest") {
          params.append("sortBy", "createdAt");
          params.append("sortOrder", "desc");
        }

        const response = await fetch(`/api/nooks?${params.toString()}`);
        if (!response.ok) {
          throw new Error("Failed to fetch nooks from api");
        }
        const result = await response.json();
        if (result.success) {
          setNooks(result.data || []);
        }
      } catch (error) {
        console.error("Error fetching nooks directory data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNooks();
  }, [debouncedSearch, noiseLevel, outletDensity, sortOption]);

  // Stagger grid animations
  const gridContainerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const cardItemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15
      }
    }
  };

  return (
    <div className={`min-h-screen ${themeMap.background} ${themeMap.text} transition-colors duration-200 flex flex-col`}>
      
      {/* Shared Navigation Navbar */}
      <Navbar />

      {/* Hero Banner Header Area */}
      <div className="bg-slate-100/50 dark:bg-slate-900/30 border-b border-slate-200 dark:border-slate-800/80 py-12 px-6">
        <div className="max-w-7xl mx-auto space-y-4">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100/80 text-teal-800 dark:bg-teal-950/40 dark:text-teal-350 border border-teal-200/50 dark:border-teal-800/50 uppercase tracking-wider">
            All Workspaces
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Find Your Next Productive Corner
          </h1>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl text-sm leading-relaxed">
            Browse through community-submitted libraries, cafes, hotel lobbies, and coworking spaces optimized for focus, outlets, and high-speed internet.
          </p>
        </div>
      </div>

      {/* Sticky Search & Filtering Control Header */}
      <div className="sticky top-16 z-40 w-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/75 py-4 transition-all">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-4 items-center justify-between">
          
          {/* Search Box */}
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, address, or vibe..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-teal-500/20 focus:bg-white dark:focus:bg-slate-900/80 border border-slate-200 dark:border-slate-800 outline-none transition-all"
            />
          </div>

          {/* Filtering Dropdowns & Sorting */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
            
            {/* Filter Dropdown 1: Noise Level */}
            <div className="flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-slate-400" />
              <select
                value={noiseLevel}
                onChange={(e) => setNoiseLevel(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 border border-slate-200 dark:border-slate-800 outline-none cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              >
                <option value="all" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Noise: All Levels</option>
                <option value="Quiet" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Quiet</option>
                <option value="Moderate" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Moderate</option>
                <option value="Vibrant" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Vibrant</option>
              </select>
            </div>

            {/* Filter Dropdown 2: Outlet Density */}
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-slate-400" />
              <select
                value={outletDensity}
                onChange={(e) => setOutletDensity(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 border border-slate-200 dark:border-slate-800 outline-none cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              >
                <option value="all" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Outlets: All Densities</option>
                <option value="Abundant" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Abundant</option>
                <option value="Moderate" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Moderate</option>
                <option value="Sparse" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Sparse</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 border-l border-slate-200 dark:border-slate-800/80 pl-3">
              <SlidersHorizontal className="w-4 h-4 text-slate-400" />
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 border border-slate-200 dark:border-slate-800 outline-none cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              >
                <option value="newest" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Newest Added</option>
                <option value="opening-asc" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Sort by Opening Time (Asc)</option>
                <option value="opening-desc" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Sort by Opening Time (Desc)</option>
              </select>
            </div>

          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-10">
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <NookCardSkeleton key={i} />
            ))}
          </div>
        ) : nooks.length === 0 ? (
          
          // No Results State
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 px-6 text-center"
          >
            <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-full text-slate-400 dark:text-slate-500 mb-4 border border-slate-200 dark:border-slate-800">
              <Inbox className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Nooks Found</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
              We couldn't find any study spots matching your search filters. Try adjusting your tags or check back later!
            </p>
            <button 
              onClick={() => {
                setSearchInput("");
                setNoiseLevel("all");
                setOutletDensity("all");
                setSortOption("newest");
              }}
              className={`px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors ${themeMap.primaryBg} ${themeMap.primaryBgHover}`}
            >
              Reset All Filters
            </button>
          </motion.div>

        ) : (
          
          // Staggered Nook Cards Grid
          <motion.div 
            variants={gridContainerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          >
            {nooks.map((nook) => {
              // Dynamic pricing badge logic
              const hasFees = nook.fees && nook.fees.type && nook.fees.type !== "none";
              let feeBadgeText = "Free Workspace";
              if (hasFees && nook.fees) {
                const amount = nook.fees.amount ?? 0;
                const currency = nook.fees.currency ? nook.fees.currency.toUpperCase() : "USD";
                const typeLabel = nook.fees.type === "hourly" ? "hourly" 
                                : nook.fees.type === "daily" ? "day"
                                : nook.fees.type === "weekly" ? "weekly"
                                : nook.fees.type === "monthly" ? "monthly"
                                : nook.fees.type;
                feeBadgeText = `$${amount} ${currency} / ${typeLabel}`;
              }

              return (
                <motion.div
                  key={nook._id}
                  variants={cardItemVariants}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className={`rounded-2xl overflow-hidden ${themeMap.surface} border ${themeMap.border} shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group`}
                >
                  {/* Card Header Media */}
                  <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img 
                      src={nook.imageUrl || "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=600&auto=format&fit=crop"} 
                      alt={nook.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/40 z-10"></div>
                    
                    {/* Workspace Category Tag */}
                    <div className="absolute bottom-3 left-3 z-20">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-700/90 text-white uppercase tracking-wider">
                        {nook.type}
                      </span>
                    </div>

                    {/* Fees Dynamic Badge */}
                    <div className="absolute top-3 right-3 z-20">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        hasFees
                          ? "bg-amber-500/95 text-slate-950 border-amber-400"
                          : "bg-emerald-600/95 text-white border-emerald-500"
                      }`}>
                        {feeBadgeText}
                      </span>
                    </div>
                  </div>

                  {/* Card Content Area */}
                  <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                    
                    {/* Header Info */}
                    <div className="space-y-2">
                      <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white line-clamp-1">
                        {nook.name}
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-3 leading-relaxed">
                        {nook.vibe}
                      </p>
                    </div>

                    {/* Specification Metadata Icons Grid */}
                    <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                      <div className="grid grid-cols-2 gap-2.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        
                        {/* WiFi Speed */}
                        <span className="flex items-center gap-1.5">
                          <Wifi className="w-3.5 h-3.5 text-teal-650 dark:text-teal-400" />
                          <span>{nook.wifiSpeed} Mbps</span>
                        </span>

                        {/* Outlet Density */}
                        <span className="flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-amber-500" />
                          <span>{nook.outletDensity} Power</span>
                        </span>

                        {/* Noise Level */}
                        <span className="flex items-center gap-1.5">
                          <Volume2 className="w-3.5 h-3.5 text-blue-500" />
                          <span>Noise: {nook.noiseLevel}</span>
                        </span>

                        {/* Timezone */}
                        <span className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-indigo-500" />
                          <span className="truncate">{nook.timezone}</span>
                        </span>

                      </div>

                      {/* Opening Hours & Address info */}
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100/50 dark:border-slate-800/30">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{nook.openingTime} - {nook.closingTime}</span>
                        </span>
                        <span className="flex items-center gap-1 max-w-[120px]">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{nook.address}</span>
                        </span>
                      </div>
                    </div>

                    {/* Interactive Action Button */}
                    <Link 
                      href={`/nooks/${nook._id}`}
                      className={`w-full text-center py-2.5 rounded-xl text-white font-semibold text-sm transition-colors mt-2 flex items-center justify-center gap-1 group/btn ${themeMap.primaryBg} ${themeMap.primaryBgHover}`}
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5" />
                    </Link>

                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

      </main>

      {/* Footer component */}
      <Footer />
    </div>
  );
}
