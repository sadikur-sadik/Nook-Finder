'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { theme as themeMap } from '@/agent/theme';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error telemetry
    console.error("Runtime App Router error:", error);
  }, [error]);

  return (
    <div className={`min-h-screen ${themeMap.background} ${themeMap.text} flex flex-col items-center justify-center p-6 text-center transition-colors duration-200`}>
      <div className="max-w-md space-y-8 flex flex-col items-center">
        
        {/* Warning Icon block */}
        <div className="relative flex items-center justify-center">
          {/* Pulsing Outer Amber Glow Ring */}
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.4, 0, 0.4],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute w-20 h-20 rounded-full bg-amber-500/20"
          />

          {/* Warning Icon core */}
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="text-amber-500 z-10"
          >
            <ShieldAlert className="w-14 h-14" />
          </motion.div>
        </div>

        {/* Text Block */}
        <div className="space-y-3">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Something went wrong
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            An unexpected error occurred while loading this page. Our telemetry trackers have been notified.
          </p>
          {error.message && (
            <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl text-left font-mono text-[10px] text-red-500 max-w-sm truncate overflow-hidden block mt-4">
              Error memo: {error.message}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-row items-center gap-4 pt-2">
          {/* Try Again Button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => reset()}
            className={`px-5 py-3 rounded-xl text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${themeMap.accentBg} ${themeMap.accentBgHover}`}
          >
            <AlertTriangle className="w-4 h-4" />
            Try Again
          </motion.button>

          {/* Go to Home Link */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Link
              href="/"
              className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-705 dark:text-slate-300 font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
            >
              Go to Home
            </Link>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
