'use client';

import React from 'react';

/**
 * Nook Card Listing Skeleton Component (Light: bg-slate-200 / Dark: bg-slate-800/50)
 */
export function NookCardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full animate-pulse overflow-hidden shadow-sm">
      {/* Aspect Ratio Top Image */}
      <div className="w-full aspect-video bg-slate-200 dark:bg-slate-800/50" />
      
      {/* Card Contents */}
      <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {/* Title Line */}
          <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800/50 rounded-lg" />
          
          {/* Mock Description Lines */}
          <div className="h-3.5 w-5/6 bg-slate-200 dark:bg-slate-800/30 rounded" />
          <div className="h-3.5 w-2/3 bg-slate-200 dark:bg-slate-800/30 rounded" />
        </div>

        {/* 2x2 Telemetry Specs Grid */}
        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/60">
          <div className="h-5 bg-slate-200/60 dark:bg-slate-800/30 rounded-lg" />
          <div className="h-5 bg-slate-200/60 dark:bg-slate-800/30 rounded-lg" />
          <div className="h-5 bg-slate-200/60 dark:bg-slate-800/30 rounded-lg" />
          <div className="h-5 bg-slate-200/60 dark:bg-slate-800/30 rounded-lg" />
        </div>

        {/* Bottom Button Action */}
        <div className="pt-2">
          <div className="h-10 w-full bg-slate-200 dark:bg-slate-800/50 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Nook Details Page Loader Component
 */
export function NookDetailsSkeleton() {
  return (
    <div className="max-w-7xl w-full mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
      {/* Left Column (lg:col-span-8) */}
      <div className="lg:col-span-8 space-y-6">
        {/* Media aspect image */}
        <div className="rounded-2xl w-full aspect-video md:aspect-[21/9] bg-slate-200 dark:bg-slate-800/50" />

        {/* Header Block */}
        <div className="space-y-3">
          <div className="h-8 w-2/3 bg-slate-200 dark:bg-slate-800/50 rounded-xl" />
          <div className="h-4.5 w-1/3 bg-slate-200/70 dark:bg-slate-800/30 rounded-lg" />
        </div>

        {/* 2x2 Specs Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="h-16 bg-slate-200 dark:bg-slate-800/50 rounded-2xl" />
          <div className="h-16 bg-slate-200 dark:bg-slate-800/50 rounded-2xl" />
          <div className="h-16 bg-slate-200 dark:bg-slate-800/50 rounded-2xl" />
          <div className="h-16 bg-slate-200 dark:bg-slate-800/50 rounded-2xl" />
        </div>

        {/* Workspace Description Block */}
        <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="h-5 w-1/4 bg-slate-200 dark:bg-slate-800/50 rounded" />
          <div className="h-4 w-full bg-slate-200/50 dark:bg-slate-800/30 rounded" />
          <div className="h-4 w-5/6 bg-slate-200/50 dark:bg-slate-800/30 rounded" />
        </div>

        {/* Reviews Telemetry List */}
        <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="h-6 w-1/3 bg-slate-200 dark:bg-slate-800/50 rounded-lg" />
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 space-y-2">
            <div className="h-4 w-1/4 bg-slate-200 dark:bg-slate-800/40 rounded" />
            <div className="h-3 w-5/6 bg-slate-200/60 dark:bg-slate-800/30 rounded" />
          </div>
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 space-y-2">
            <div className="h-4 w-1/4 bg-slate-200 dark:bg-slate-800/40 rounded" />
            <div className="h-3 w-2/3 bg-slate-200/60 dark:bg-slate-800/30 rounded" />
          </div>
        </div>
      </div>

      {/* Right Column (lg:col-span-4) */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm h-96 space-y-6">
          <div className="pb-4 border-b border-slate-100 dark:border-slate-800/60">
            <div className="h-4 w-1/3 bg-slate-200 dark:bg-slate-800/30 rounded mb-2" />
            <div className="h-7 w-2/3 bg-slate-200 dark:bg-slate-800/50 rounded-lg" />
          </div>
          
          <div className="space-y-4">
            <div className="h-5 bg-slate-200/60 dark:bg-slate-800/30 rounded-lg" />
            <div className="h-5 bg-slate-200/60 dark:bg-slate-800/30 rounded-lg" />
          </div>

          <div className="pt-6">
            <div className="h-12 w-full bg-slate-200 dark:bg-slate-800/50 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Manage Nook Row Loader Component
 */
export function ManageNookSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div 
          key={idx} 
          className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-sm"
        >
          {/* Card Info Section */}
          <div className="flex items-center gap-4">
            {/* Pulsing Avatar block */}
            <div className="w-20 h-20 rounded-xl bg-slate-200 dark:bg-slate-800/50 flex-shrink-0" />
            
            {/* Label details */}
            <div className="space-y-2 min-w-0 flex-grow">
              <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800/50 rounded-lg" />
              <div className="h-3.5 w-64 bg-slate-200/70 dark:bg-slate-800/30 rounded" />
            </div>
          </div>

          {/* Centered state detail fields */}
          <div className="flex flex-wrap items-center gap-4 md:gap-8 justify-between md:justify-end">
            <div className="w-12 h-6 bg-slate-200/70 dark:bg-slate-800/30 rounded-full" />
            <div className="w-16 h-6 bg-slate-200/70 dark:bg-slate-800/30 rounded-full" />
            
            {/* Mock Action Controls */}
            <div className="flex gap-2">
              <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800/50" />
              <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800/50" />
              <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800/50" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Booking Ticket Pass Loader Component
 */
export function TicketSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {Array.from({ length: 2 }).map((_, idx) => (
        <div 
          key={idx} 
          className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12 min-h-[180px]"
        >
          {/* Main Stub */}
          <div className="md:col-span-8 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="h-6 w-1/2 bg-slate-200 dark:bg-slate-800/50 rounded-lg" />
              <div className="h-3.5 w-2/3 bg-slate-200/70 dark:bg-slate-800/30 rounded" />
            </div>

            <div className="flex gap-4 pt-3 border-t border-slate-100 dark:border-slate-800/40">
              <div className="h-8 w-24 bg-slate-200/70 dark:bg-slate-800/30 rounded-lg" />
              <div className="h-8 w-24 bg-slate-200/70 dark:bg-slate-800/30 rounded-lg" />
            </div>
          </div>

          {/* Separation Line */}
          <div className="hidden md:flex md:col-span-1 justify-center items-center relative">
            <div className="w-0 h-full border-l-2 border-dashed border-slate-200 dark:border-slate-800" />
          </div>

          {/* Tear Stub */}
          <div className="md:col-span-3 p-6 flex flex-col justify-between items-center md:items-start bg-slate-50/50 dark:bg-slate-950/20 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800/40 space-y-4">
            <div className="h-5 w-24 bg-slate-200 dark:bg-slate-800/50 rounded mx-auto md:mx-0" />
            <div className="w-32 h-10 bg-slate-200/60 dark:bg-slate-800/40 rounded-md mx-auto md:mx-0" />
          </div>
        </div>
      ))}
    </div>
  );
}
