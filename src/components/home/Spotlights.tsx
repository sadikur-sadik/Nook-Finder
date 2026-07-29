'use client';

import { useState } from 'react';
import { motion, AnimatePresence, Variants } from 'motion/react';
import { theme as themeMap } from '@/agent/theme';
import { ChevronLeft, ChevronRight, Quote, User } from 'lucide-react';

export default function Spotlights() {
  const spotlights = [
    {
      quote: "NookFinder completely solved my remote work anxiety. I found a hidden public archives room downtown that is absolutely silent, has free gigabit university Wi-Fi, and is completely free to access. My productivity has doubled!",
      author: "Sarah Lin",
      role: "Freelance UI Designer",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
      nook: "Central Archives Annex"
    },
    {
      quote: "As a postgraduate student, I was tired of crowded cafe lines and noisy tables. Through the community ratings, I discovered a greenhouse conservatory lobby with high-speed power outlets at almost every planter box bench. It's a gorgeous place to study.",
      author: "David Vance",
      role: "PhD Candidate",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      nook: "The Greenhouse Conservatory"
    },
    {
      quote: "When traveling as a digital nomad, finding stable internet with outlets is a constant battle. NookFinder allows me to immediately filter for vetted cafes with 100+ Mbps lines and low noise levels. It's my go-to mapping tool.",
      author: "Elena Rostov",
      role: "Distributed Engineer",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop",
      nook: "Craft & Drip Café"
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0); // -1 for left, 1 for right

  const slideVariants: Variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 100 : -100,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.3 }
      }
    },
    exit: (dir: number) => ({
      x: dir < 0 ? 100 : -100,
      opacity: 0,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.3 }
      }
    })
  };

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % spotlights.length);
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + spotlights.length) % spotlights.length);
  };

  const current = spotlights[currentIndex];

  return (
    <section className="py-16 md:py-24 max-w-5xl mx-auto px-6 overflow-hidden">
      
      {/* Header */}
      <div className="text-center space-y-3 mb-12">
        <span className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-widest block">
          Community Stories
        </span>
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Nomad & Student Spotlights
        </h2>
      </div>

      {/* Testimonial Box */}
      <div className={`relative p-8 md:p-12 rounded-3xl ${themeMap.surface} border ${themeMap.border} shadow-lg flex flex-col md:flex-row items-center gap-8`}>
        
        {/* Large Decorative Quote mark */}
        <div className="absolute top-6 left-6 text-teal-700/5 dark:text-teal-400/5 -z-10 pointer-events-none">
          <Quote className="w-24 h-24 stroke-[4]" />
        </div>

        {/* Carousel Content */}
        <div className="flex-1 w-full relative min-h-[160px] flex items-center">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-6 w-full text-center md:text-left"
            >
              <p className="text-slate-650 dark:text-slate-300 italic text-base md:text-lg leading-relaxed font-medium">
                "{current.quote}"
              </p>
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-center md:justify-start gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-teal-700/20 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    {current.avatar ? (
                      <img src={current.avatar} alt={current.author} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">{current.author}</h4>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px]">{current.role}</p>
                  </div>
                </div>
                <div className="inline-flex justify-center">
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-teal-100/50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-400 border border-teal-500/10">
                    Vouched Spot: <b>{current.nook}</b>
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slider Navigation Buttons */}
        <div className="flex md:flex-col gap-3 justify-center">
          <button 
            onClick={handlePrev}
            className="p-3 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            aria-label="Previous Testimonial"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={handleNext}
            className="p-3 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            aria-label="Next Testimonial"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

      </div>

    </section>
  );
}
