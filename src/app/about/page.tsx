'use client';

import React from 'react';
import Link from 'next/link';
import { motion, Variants } from 'motion/react';
import { 
  ShieldCheck, 
  Building2, 
  Sparkles, 
  Leaf, 
  TrendingUp, 
  ArrowRight,
  Wifi,
  MapPin,
  HelpCircle
} from 'lucide-react';
import { theme as themeMap } from '@/agent/theme';
import { Navbar } from '@/components/Navbar';
import Footer from '@/components/home/Footer';

export default function AboutPage() {
  // Stagger Container animation variant
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  // Child items animation variant
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 15 }
    }
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between ${themeMap.background} ${themeMap.text} transition-colors duration-200`}>
      {/* Navigation header */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-grow">
        
        {/* Section 1: Hero / Mission Statement */}
        <section className="relative overflow-hidden py-20 md:py-28 px-6 text-center max-w-4xl mx-auto">
          {/* Subtle Background Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-teal-500/10 blur-3xl -z-10" />
          
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <motion.span 
              variants={itemVariants}
              className={`text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-full bg-emerald-500/10 ${themeMap.accentText}`}
            >
              Our Philosophy
            </motion.span>
            
            <motion.h1 
              variants={itemVariants}
              className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]"
            >
              Redefining the <span className="bg-gradient-to-r from-teal-700 to-emerald-500 bg-clip-text text-transparent">Remote Workspace</span>
            </motion.h1>
            
            <motion.p 
              variants={itemVariants}
              className="text-base md:text-lg text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-2xl mx-auto"
            >
              NookFinder was built to solve the silent challenges of remote professionals. We believe productivity shouldn't require battling isolation from home, dealing with hostile or noisy café tables, or signing expensive monthly corporate office leases. Our platform is mapping dedicated "nooks" designed specifically for get-work-done days.
            </motion.p>
          </motion.div>
        </section>

        {/* Section 2: Core Pillars Grid */}
        <section className="py-16 px-6 max-w-6xl mx-auto">
          <div className="text-center space-y-3 mb-12">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Our Three Core Pillars</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">How NookFinder transforms local exploration</p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {/* Pillar 1 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between space-y-6 group transition-all"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 flex items-center justify-center text-teal-600 dark:text-teal-400 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-850 dark:text-white">Crowdsourced & Verified</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  No corporate brokers. Every single nook rating, verified Wi-Fi speed, and power outlet density level is inputted and authenticated by real remote workers on the ground.
                </p>
              </div>
            </motion.div>

            {/* Pillar 2 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between space-y-6 group transition-all"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 flex items-center justify-center text-teal-600 dark:text-teal-400 group-hover:scale-110 transition-transform">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-850 dark:text-white">Support Local Business</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  We bridge the gap with local businesses, channeling weekday foot traffic and revenue into independent neighborhood cafés during off-peak morning and afternoon slots.
                </p>
              </div>
            </motion.div>

            {/* Pillar 3 */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between space-y-6 group transition-all"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 flex items-center justify-center text-teal-600 dark:text-teal-400 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-850 dark:text-white">Zero Barrier To Entry</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  NookFinder is dedicated to mapping free public spaces like city libraries, community hubs, and public pavilions alongside local cafés, keeping study spaces inclusive.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Section 3: Metric & Movement Section */}
        <section className="py-16 px-6 max-w-6xl mx-auto border-t border-slate-200/50 dark:border-slate-800/40">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Narrative Text */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <span className={`text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ${themeMap.accentText}`}>
                <Leaf className="w-4 h-4 text-emerald-500" />
                The Third-Space Movement
              </span>
              
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white leading-[1.2]">
                Repurposing Spaces for a Greener Tomorrow
              </h2>
              
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Constructing concrete commercial complexes is carbon-heavy and leads to empty structures during non-standard hours. By repurposing under-occupied local cafés, study rooms, and public libraries during the day, we reduce urban sprawl and build a sustainable local infrastructure.
              </p>
              
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Remote work shouldn't mean isolating inside apartments. We believe in mapping high-quality shared spaces where people feel connected to their local neighborhood.
              </p>
            </motion.div>

            {/* Right Metrics Grid */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-2 gap-6"
            >
              {/* Metric 1 */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between shadow-sm space-y-2">
                <span className="text-2xl md:text-3xl font-black bg-gradient-to-r from-teal-700 to-emerald-500 bg-clip-text text-transparent">1,200+</span>
                <span className="text-[10px] md:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Verified Nooks</span>
              </div>
              
              {/* Metric 2 */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between shadow-sm space-y-2">
                <span className="text-2xl md:text-3xl font-black bg-gradient-to-r from-teal-700 to-emerald-500 bg-clip-text text-transparent">150+</span>
                <span className="text-[10px] md:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Partner Cafés</span>
              </div>

              {/* Metric 3 */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between shadow-sm space-y-2">
                <div className="flex items-center gap-1">
                  <span className="text-2xl md:text-3xl font-black bg-gradient-to-r from-teal-700 to-emerald-500 bg-clip-text text-transparent">145</span>
                  <span className="text-xs font-black text-emerald-500">Mbps</span>
                </div>
                <span className="text-[10px] md:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Average Wi-Fi</span>
              </div>

              {/* Metric 4 */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between shadow-sm space-y-2">
                <span className="text-2xl md:text-3xl font-black bg-gradient-to-r from-teal-700 to-emerald-500 bg-clip-text text-transparent">100%</span>
                <span className="text-[10px] md:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Free Public Spots</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Section 4: Public Interactive CTA Banner */}
        <section className="py-10 px-6 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-teal-750/5 dark:bg-slate-900 border border-teal-500/20 rounded-3xl p-10 text-center flex flex-col items-center justify-center space-y-6"
          >
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white max-w-lg leading-tight">
              Ready to Discover Your Next Study or Work Nook?
            </h2>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed font-medium">
              Start searching quiet cafés, libraries, and open spaces in your neighborhood immediately. Join our remote worker directory today.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center pt-2">
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="w-full sm:w-auto">
                <Link
                  href="/nooks"
                  className={`w-full sm:w-auto px-6 py-3 rounded-xl text-white font-bold text-xs shadow-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${themeMap.primaryBg} ${themeMap.primaryBgHover}`}
                >
                  Browse Nooks
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="w-full sm:w-auto">
                <Link
                  href="/sign-up"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-705 dark:text-slate-350 dark:text-slate-300 font-bold text-xs transition-colors flex items-center justify-center"
                >
                  Join Community
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </section>

      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
