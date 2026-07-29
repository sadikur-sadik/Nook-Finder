'use client';

import { motion, Variants } from 'motion/react';
import Link from 'next/link';
import { theme as themeMap } from '@/agent/theme';
import { Compass, Bot, ArrowRight } from 'lucide-react';

export default function Hero() {
  // Stagger animation container variants
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const childVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' }
    }
  };

  return (
    <section className="relative overflow-hidden py-16 md:py-24 max-w-7xl mx-auto px-6">
      
      {/* Decorative blurry background circles */}
      <div className="absolute top-1/4 left-1/10 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl -z-10 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Text Column */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-7 space-y-6 text-left"
        >
          {/* Staggered badge */}
          <motion.div variants={childVariants} className="inline-flex">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-100/50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20">
              <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Discover Secret Productive Spots
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1 
            variants={childVariants}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] text-slate-900 dark:text-white"
          >
            Find Your Next <br />
            <span className="bg-gradient-to-r from-teal-700 to-emerald-500 bg-clip-text text-transparent">
              Productive Afternoon.
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p 
            variants={childVariants}
            className="text-lg text-slate-650 dark:text-slate-400 max-w-xl leading-relaxed"
          >
            Ditch the noisy coffee house lines. Discover quiet public libraries, hidden work-friendly café corners, and shared open workspaces mapped by remote professionals like you.
          </motion.p>

          {/* Call-to-actions */}
          <motion.div 
            variants={childVariants}
            className="flex flex-col sm:flex-row gap-4 pt-2"
          >
            <Link
              href="/nooks"
              className="inline-flex items-center justify-center bg-teal-700 hover:bg-teal-800 text-white font-semibold text-base py-3.5 px-8 rounded-xl shadow-lg shadow-teal-700/20 transition-colors"
            >
              Browse Nooks
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
            <Link
              href="/ai-assistant"
              className="inline-flex items-center justify-center border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-350 font-semibold text-base py-3.5 px-8 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors gap-2"
            >
              <Bot className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Ask AI Recommender
            </Link>
          </motion.div>
        </motion.div>

        {/* Right Animated SVG Column */}
        <div className="lg:col-span-5 flex justify-center items-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, type: 'spring', bounce: 0.2 }}
            className="relative w-full aspect-square max-w-[450px]"
          >
            <svg 
              viewBox="0 0 500 500" 
              className="w-full h-full drop-shadow-2xl"
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Ground Grid lines (subtle base) */}
              <path d="M50 380 H450 M100 420 H400 M150 460 H350" stroke="currentColor" strokeWidth="2" className="text-slate-200 dark:text-slate-800" opacity="0.4" />
              
              {/* Steaming Coffee Cup Group */}
              <motion.g 
                initial={{ y: 0 }}
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                {/* Steaming coffee cup body */}
                <path d="M100 320 C100 360 140 360 140 320 H100 Z" fill="currentColor" className="text-teal-700/10 dark:text-teal-400/15" />
                <path d="M95 320 H145 C145 365 95 365 95 320 Z" stroke="currentColor" strokeWidth="4" className="text-teal-700 dark:text-teal-450" />
                {/* Handle */}
                <path d="M145 330 C155 330 155 345 145 345" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-teal-700 dark:text-teal-455" />
                {/* Plate */}
                <path d="M85 365 H155" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-slate-400 dark:text-slate-600" />
                
                {/* Steaming Aroma Lines */}
                <motion.path 
                  d="M110 310 C108 300 112 290 110 280" 
                  stroke="currentColor" 
                  strokeWidth="3" 
                  strokeLinecap="round" 
                  className="text-emerald-500 dark:text-emerald-450"
                  animate={{ 
                    pathLength: [0, 1, 1],
                    pathOffset: [0, 0, 1],
                    opacity: [0, 1, 0] 
                  }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.path 
                  d="M120 310 C118 298 122 288 120 276" 
                  stroke="currentColor" 
                  strokeWidth="3" 
                  strokeLinecap="round" 
                  className="text-emerald-500 dark:text-emerald-450"
                  animate={{ 
                    pathLength: [0, 1, 1],
                    pathOffset: [0, 0, 1],
                    opacity: [0, 1, 0] 
                  }}
                  transition={{ duration: 2.5, delay: 0.8, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.path 
                  d="M130 310 C128 300 132 290 130 280" 
                  stroke="currentColor" 
                  strokeWidth="3" 
                  strokeLinecap="round" 
                  className="text-emerald-500 dark:text-emerald-450"
                  animate={{ 
                    pathLength: [0, 1, 1],
                    pathOffset: [0, 0, 1],
                    opacity: [0, 1, 0] 
                  }}
                  transition={{ duration: 2.5, delay: 0.4, repeat: Infinity, ease: "easeInOut" }}
                />
              </motion.g>

              {/* Hovering Laptop Group */}
              <motion.g 
                initial={{ y: 0 }}
                animate={{ y: [-6, 6, -6] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              >
                {/* Glowing Aura Behind Screen */}
                <circle cx="280" cy="220" r="110" fill="url(#tealGradient)" opacity="0.15" />
                
                {/* Laptop Base */}
                <path d="M190 285 L160 315 H400 L370 285 H190 Z" fill="currentColor" className="text-slate-100 dark:text-slate-800" />
                <path d="M190 285 L160 315 H400 L370 285 Z" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" className="text-slate-700 dark:text-slate-200" />
                {/* Keypad Trackpad */}
                <path d="M250 305 H310" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-slate-400 dark:text-slate-600" />

                {/* Laptop Screen Body */}
                <rect x="200" y="140" width="160" height="110" rx="6" fill="currentColor" className="text-slate-900 dark:text-slate-950" stroke="currentColor" strokeWidth="6" />
                
                {/* Screen Content Graphic */}
                <rect x="210" y="150" width="140" height="90" rx="3" fill="currentColor" className="text-teal-900/10 dark:text-teal-400/5" />
                
                {/* Floating Code Lines inside screen */}
                <motion.line x1="220" y1="165" x2="280" y2="165" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-teal-700 dark:text-teal-400"
                  animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} />
                <motion.line x1="220" y1="178" x2="310" y2="178" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-emerald-500 dark:text-emerald-450"
                  animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }} />
                <motion.line x1="220" y1="191" x2="250" y2="191" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-slate-400 dark:text-slate-650" />
                
                {/* Mini Circle Dot Indicator on screen */}
                <circle cx="280" cy="220" r="10" stroke="currentColor" strokeWidth="2" className="text-emerald-500" strokeDasharray="2 2" />
                <circle cx="280" cy="220" r="4" fill="currentColor" className="text-emerald-500" />

                {/* Pulsing Wi-Fi Waves emanating from Laptop Screen */}
                <motion.path 
                  d="M260 100 C270 90 290 90 300 100" 
                  stroke="currentColor" 
                  strokeWidth="4" 
                  strokeLinecap="round"
                  className="text-teal-700 dark:text-teal-400"
                  animate={{ opacity: [0.2, 1, 0.2], scale: [0.95, 1.05, 0.95] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.path 
                  d="M245 80 C265 60 295 60 315 80" 
                  stroke="currentColor" 
                  strokeWidth="4" 
                  strokeLinecap="round"
                  className="text-teal-650 dark:text-teal-450"
                  animate={{ opacity: [0.1, 1, 0.1], scale: [0.92, 1.08, 0.92] }}
                  transition={{ duration: 2, delay: 0.4, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.path 
                  d="M230 60 C260 30 300 30 330 60" 
                  stroke="currentColor" 
                  strokeWidth="4" 
                  strokeLinecap="round"
                  className="text-emerald-500 dark:text-emerald-400"
                  animate={{ opacity: [0, 1, 0], scale: [0.9, 1.1, 0.9] }}
                  transition={{ duration: 2, delay: 0.8, repeat: Infinity, ease: "easeInOut" }}
                />
              </motion.g>

              {/* Plant Pot decoration */}
              <motion.g 
                initial={{ rotate: 0 }}
                animate={{ rotate: [-1, 1, -1] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="origin-bottom"
                style={{ transformOrigin: '380px 370px' }}
              >
                {/* Pot */}
                <path d="M365 340 L370 375 H395 L400 340 H365 Z" fill="currentColor" className="text-slate-300 dark:text-slate-700" />
                {/* Leaves */}
                <path d="M380 340 C360 310 350 330 365 340 Z" fill="currentColor" className="text-emerald-600 dark:text-emerald-500" />
                <path d="M382 340 C382 300 395 310 388 340 Z" fill="currentColor" className="text-emerald-700 dark:text-emerald-600" />
                <path d="M385 340 C410 315 415 330 395 340 Z" fill="currentColor" className="text-emerald-600 dark:text-emerald-500" />
              </motion.g>

              {/* Gradients */}
              <defs>
                <radialGradient id="tealGradient" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#0f766e" />
                  <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
                </radialGradient>
              </defs>
            </svg>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
