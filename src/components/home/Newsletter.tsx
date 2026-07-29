'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { theme as themeMap } from '@/agent/theme';
import { Mail, Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    // Simulate API registration
    setTimeout(() => {
      setLoading(false);
      setEmail('');
      toast.success("Subscribed successfully! Welcome to NookFinder.");
    }, 1200);
  };

  return (
    <section className="py-16 md:py-24 max-w-7xl mx-auto px-6">
      
      {/* Newsletter Card with pulsing green glow background */}
      <div className="relative rounded-3xl overflow-hidden p-8 md:p-16 border border-teal-500/20 shadow-xl bg-slate-900 text-white z-10">
        
        {/* Pulsing overlay pattern */}
        <motion.div 
          animate={{ 
            opacity: [0.1, 0.25, 0.1],
            scale: [1, 1.03, 1] 
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-gradient-to-r from-teal-900 via-emerald-950 to-teal-950 -z-20 pointer-events-none"
        />

        {/* Floating background dot elements */}
        <div className="absolute top-10 left-10 w-24 h-24 bg-teal-500/10 rounded-full blur-xl -z-10" />
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-xl -z-10" />

        <div className="max-w-2xl mx-auto text-center space-y-6">
          
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold bg-teal-850/80 text-teal-300 border border-teal-500/20 uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              Weekly Nook Digests
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Discover Fresh Spots Before Anyone Else
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            Subscribe to our weekly digest. Get curated maps, Wi-Fi speed reports, and insider tips on newly mapped cafés and workspaces in your area.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 items-center max-w-md mx-auto pt-4">
            <div className="relative w-full">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full pl-11 pr-4 py-3.5 bg-slate-950/60 border border-slate-800 focus:border-teal-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/20 text-sm text-slate-200 placeholder-slate-500"
                required
                disabled={loading}
              />
            </div>
            
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto py-3.5 px-6 rounded-xl bg-teal-650 hover:bg-teal-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 flex-shrink-0"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span>Subscribe</span>
              )}
            </motion.button>
          </form>

        </div>

      </div>
    </section>
  );
}
