'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { theme as themeMap } from '@/agent/theme';
import { Coffee, Github, Linkedin } from 'lucide-react';

const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "All Nooks", href: "/nooks" },
    { name: "About", href: "/about" }
  ];

  const socialLinks = [
    { name: "Github", href: "https://github.com", icon: Github },
    { name: "LinkedIn", href: "https://linkedin.com", icon: Linkedin },
    { name: "X", href: "https://x.com", icon: XIcon }
  ];

  return (
    <footer className="w-full bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-t border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-10">
        
        {/* Top Grid Area */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Logo & Description */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="text-2xl font-bold tracking-tight text-teal-700 dark:text-teal-400 flex items-center gap-2">
              <Coffee className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              NookFinder
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              Vetted study spaces and quiet work café corners mapped by the remote workforce for remote workers. Finding deep focus shouldn't be a struggle.
            </p>
          </div>

          {/* Site Navigation */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Navigation</h4>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link 
                    href={link.href}
                    className="text-xs text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-400 transition-colors font-medium flex items-center gap-1"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Links */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Community</h4>
            <div className="flex gap-4">
              {socialLinks.map((soc) => (
                <motion.a
                  key={soc.name}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, opacity: 0.8 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                  aria-label={soc.name}
                >
                  <soc.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>

        </div>

        {/* Divider Line */}
        <div className="w-full border-t border-slate-200 dark:border-slate-800" />

        {/* Bottom Area */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-550 dark:text-slate-450 font-medium">
          <span>&copy; {currentYear} NookFinder. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="#" className="hover:underline">Privacy Policy</Link>
            <Link href="#" className="hover:underline">Terms of Service</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
