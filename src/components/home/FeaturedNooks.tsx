'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { Button } from '@heroui/react';
import { theme as themeMap } from '@/agent/theme';
import { Wifi, Zap, Volume2, Star, MapPin, ArrowRight } from 'lucide-react';

export default function FeaturedNooks() {
  const nooks = [
    {
      id: "6a6833f36d99c45deaff732c",
      title: "The Daily Grind Café",
      image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=600&auto=format&fit=crop",
      desc: "Warm conservatory-style café with a long oak workbench, dedicated sockets, and superb locally roasted coffee.",
      wifi: "150 Mbps",
      outlets: "Abundant",
      noise: "Quiet",
      rating: 4.9,
      location: "Downtown",
      tag: "Cozy Café"
    },
    {
      id: "6a6834296d99c45deaff732d",
      title: "Metropolitan Library Annex",
      image: "https://images.unsplash.com/photo-1568667256549-094345857637?q=80&w=600&auto=format&fit=crop",
      desc: "Quiet study booths with individual task lights, high-speed university network access, and panoramic park views.",
      wifi: "250 Mbps",
      outlets: "At Every Seat",
      noise: "Silent",
      rating: 4.8,
      location: "Cultural Quarter",
      tag: "Library Corner"
    },
    {
      id: "6a66132b1b1325206a78b80d",
      title: "The Greenhouse Lobby",
      image: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=600&auto=format&fit=crop",
      desc: "Stunning sunlit open public atrium with indoor plants, modular lounge seating, and a quick-service espresso kiosk.",
      wifi: "120 Mbps",
      outlets: "Select Tables",
      noise: "Moderate",
      rating: 4.7,
      location: "Financial District",
      tag: "Public Space"
    },
    {
      id: "6a66132b1b1325206a78b80e",
      title: "Craft & Focus Workspace",
      image: "https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?q=80&w=600&auto=format&fit=crop",
      desc: "Design-centric workspace offering height-adjustable standing desks, ergonomics, and private soundproof call pods.",
      wifi: "300 Mbps",
      outlets: "Abundant",
      noise: "Quiet",
      rating: 4.9,
      location: "West End",
      tag: "Co-Working"
    }
  ];

  return (
    <section className="py-16 md:py-24 max-w-7xl mx-auto px-6">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-12">
        <div className="space-y-3">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Featured Work Nooks of the Week
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl">
            Browse highly-rated spaces optimized for focus, high-speed connectivity, and ergonomic remote workflows.
          </p>
        </div>
        <Link 
          href="/nooks" 
          className="text-teal-700 dark:text-teal-400 font-semibold flex items-center gap-1 hover:gap-2 transition-all text-sm group"
        >
          Explore All Nooks 
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* 4-Card Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {nooks.map((nook, index) => (
          <motion.div
            key={nook.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ y: -6, scale: 1.02 }}
            className={`rounded-2xl overflow-hidden ${themeMap.surface} border ${themeMap.border} shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group`}
          >
            {/* Header Image Area */}
            <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <img 
                src={nook.image} 
                alt={nook.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/40 z-10"></div>
              
              {/* Category Tag */}
              <div className="absolute bottom-3 left-3 z-20">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-700/90 text-white uppercase tracking-wider">
                  {nook.tag}
                </span>
              </div>

              {/* Rating Tag */}
              <div className="absolute top-3 right-3 z-20 flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-black/60 backdrop-blur-sm text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span>{nook.rating}</span>
              </div>
            </div>

            {/* Content Area */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white line-clamp-1">
                  {nook.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-3 leading-relaxed">
                  {nook.desc}
                </p>
              </div>

              {/* Specs Tag Grid */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1 font-medium">
                    <Wifi className="w-3.5 h-3.5 text-teal-750 dark:text-teal-400" />
                    {nook.wifi}
                  </span>
                  <span className="flex items-center gap-1 font-medium">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    {nook.outlets}
                  </span>
                  <span className="flex items-center gap-1 font-medium col-span-2">
                    <Volume2 className="w-3.5 h-3.5 text-blue-500" />
                    <span>Noise: <b className="text-slate-700 dark:text-slate-300 font-semibold">{nook.noise}</b></span>
                  </span>
                </div>

                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>{nook.location}</span>
                </div>
              </div>

              {/* View Details Button */}
              <Link 
                href={`/nooks/${nook.id}`}
                className="w-full text-center py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm transition-colors mt-2"
              >
                View Details
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

    </section>
  );
}
