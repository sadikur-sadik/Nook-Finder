'use client';

import { motion, Variants } from 'motion/react';
import { theme as themeMap } from '@/agent/theme';
import { Wifi, Zap, Armchair, VolumeX } from 'lucide-react';

export default function Amenities() {
  const criteria = [
    {
      title: "Gigabit Wi-Fi Speed",
      desc: "We prioritize spaces boasting latency-free, high-speed fiber networks verified via community speed tests so you can join zoom calls without drops.",
      icon: Wifi,
      color: "text-teal-700 dark:text-teal-400 bg-teal-100/50 dark:bg-teal-950/20"
    },
    {
      title: "Guaranteed Power Outlets",
      desc: "Never run out of charge. We map locations offering wall-adjacent plug sockets or communal workbench power stripes.",
      icon: Zap,
      color: "text-amber-600 dark:text-amber-400 bg-amber-100/50 dark:bg-amber-950/20"
    },
    {
      title: "Ergonomic Seating Comfort",
      desc: "Work comfortably with high-back seating, wide oak tables, and cushioned sofa booths engineered for 4+ hour study intervals.",
      icon: Armchair,
      color: "text-emerald-700 dark:text-emerald-400 bg-emerald-100/50 dark:bg-emerald-950/20"
    },
    {
      title: "Productive Noise Levels",
      desc: "Filter locations by noise profiles—from silent public library study zones to cozy cafés with soft, inspiring background music.",
      icon: VolumeX,
      color: "text-blue-700 dark:text-blue-400 bg-blue-100/50 dark:bg-blue-950/20"
    }
  ];

  // Animation variants
  const gridVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', damping: 20, stiffness: 100 }
    }
  };

  return (
    <section className="py-16 md:py-24 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto space-y-3 mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Crucial Nook Amenity Standards
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            Every location mapped by our community is vetted against four core productivity pillars to ensure a optimal remote working experience.
          </p>
        </div>

        {/* Staggered Entrance Grid */}
        <motion.div 
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {criteria.map((item) => (
            <motion.div
              key={item.title}
              variants={itemVariants}
              className={`p-8 rounded-2xl ${themeMap.surface} border ${themeMap.border} shadow-sm hover:shadow-md transition-all flex items-start gap-5`}
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${item.color}`}>
                <item.icon className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-850 dark:text-slate-200">
                  {item.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
