'use client';

import { motion } from 'motion/react';
import { theme as themeMap } from '@/agent/theme';
import { Wifi, Zap, UserCheck, ShieldCheck } from 'lucide-react';

export default function Stats() {
  const stats = [
    { 
      value: "480+", 
      label: "Verified Wi-Fi Spots", 
      desc: "Speed-tested and verified fiber connections.",
      icon: Wifi,
      color: "text-teal-700 dark:text-teal-400 bg-teal-100/50 dark:bg-teal-950/20"
    },
    { 
      value: "98%", 
      label: "Power Outlet Density", 
      desc: "Tables containing dedicated sockets.",
      icon: Zap,
      color: "text-amber-600 dark:text-amber-400 bg-amber-100/50 dark:bg-amber-950/20"
    },
    { 
      value: "15k+", 
      label: "Active Remote Workers", 
      desc: "Community members mapping weekly.",
      icon: UserCheck,
      color: "text-emerald-700 dark:text-emerald-400 bg-emerald-100/50 dark:bg-emerald-950/20"
    },
    { 
      value: "100%", 
      label: "Vetted & Reviewer Audited", 
      desc: "Zero fake entries allowed on mapping.",
      icon: ShieldCheck,
      color: "text-blue-700 dark:text-blue-400 bg-blue-100/50 dark:bg-blue-950/20"
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ 
                duration: 0.5, 
                delay: idx * 0.1, 
                type: 'spring', 
                stiffness: 100 
              }}
              className={`p-8 rounded-2xl ${themeMap.surface} border ${themeMap.border} shadow-sm space-y-4 hover:shadow-md transition-shadow duration-300`}
            >
              <div className="flex justify-between items-start">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {stat.value}
                </span>
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-base text-slate-850 dark:text-slate-250">
                  {stat.label}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {stat.desc}
                </p>
              </div>
            </motion.div>
          ))}

        </div>
      </div>
    </section>
  );
}
