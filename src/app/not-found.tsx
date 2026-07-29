'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { MapPin, Compass } from 'lucide-react';
import { theme as themeMap } from '@/agent/theme';

export default function NotFound() {
  return (
    <div className={`min-h-screen ${themeMap.background} ${themeMap.text} flex flex-col items-center justify-center p-6 text-center transition-colors duration-200`}>
      <div className="max-w-md space-y-8 flex flex-col items-center">
        
        {/* Animated Icon Block */}
        <div className="relative flex items-center justify-center">
          {/* Pulsing Outer Ring */}
          <motion.div
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.3, 0, 0.3],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute w-24 h-24 rounded-full bg-teal-500/20"
          />
          
          {/* Compass Rotating Icon */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            className="text-slate-300 dark:text-slate-700 absolute w-20 h-20 opacity-30"
          >
            <Compass className="w-full h-full" />
          </motion.div>

          {/* Core Pulsing MapPin */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="text-teal-700 dark:text-teal-400 z-10"
          >
            <MapPin className="w-12 h-12" />
          </motion.div>
        </div>

        {/* Text Block */}
        <div className="space-y-3">
          <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-teal-700 to-emerald-500 bg-clip-text text-transparent">
            404
          </h1>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Page Not Found
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
            We searched our coordinates but couldn't find this workspace nook. It might have been deleted, moved, or never existed in NookFinder.
          </p>
        </div>

        {/* Home Redirect Button */}
        <div className="pt-2">
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Link
              href="/"
              className={`px-6 py-3 rounded-xl text-white font-bold text-xs shadow-lg transition-all flex items-center gap-2 cursor-pointer ${themeMap.primaryBg} ${themeMap.primaryBgHover}`}
            >
              Return Home
            </Link>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
