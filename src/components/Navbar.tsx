'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence, Variants } from 'motion/react';
import { toast } from 'react-toastify';
import { 
  Coffee, 
  Sun,
  Moon,
  Menu,
  X,
  User,
  Plus,
  Table,
  Bot,
  Ticket,
  LogOut,
  Settings
} from 'lucide-react';
import { useTheme } from '@/app/providers';
import { theme as themeMap } from '@/agent/theme';
import { authClient } from '@/lib/auth-client';
import { ProfileDrawer } from './profile-drawer';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { data: session, isPending } = authClient.useSession();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const toggleMobileMenu = () => setMobileMenuOpen(prev => !prev);

  type Route = {
    name: string;
    path: string;
    icon?: React.ComponentType<{ className?: string }>;
  };

  const loggedOutRoutes: Route[] = [
    { name: 'Home', path: '/' },
    { name: 'All Nooks', path: '/nooks' },
    { name: 'About', path: '/about' }
  ];

  const loggedInRoutes: Route[] = [
    { name: 'Home', path: '/' },
    { name: 'All Nooks', path: '/nooks' },
    { name: 'Add Nook', path: '/items/add', icon: Plus },
    { name: 'Manage Nooks', path: '/nooks/manage', icon: Table },
    { name: 'AI Assistant', path: '/ai-assistant', icon: Bot },
    { name: 'My Tickets', path: '/bookings/my-tickets', icon: Ticket }
  ];

  const currentRoutes = session ? loggedInRoutes : loggedOutRoutes;

  const handleSignOut = async () => {
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success("Signed out successfully!");
            setMobileMenuOpen(false);
            router.push('/');
          },
          onError: (ctx) => {
            toast.error(ctx.error.message || "Failed to sign out");
          }
        }
      });
    } catch (err) {
      toast.error("Error signing out");
    }
  };

  // Animation variants for the mobile sliding drawer
  const drawerVariants: Variants = {
    hidden: { x: '100%' },
    visible: { 
      x: 0,
      transition: { type: 'spring', damping: 25, stiffness: 200 }
    },
    exit: { 
      x: '100%',
      transition: { ease: 'easeInOut', duration: 0.2 }
    }
  };

  return (
    <>
      <nav className={`sticky top-0 z-40 ${themeMap.glassNavbar}`}>
        {isPending ? (
          // Skeleton loader to prevent layout shifts or visual glitches on initial mount
          <div className="flex items-center justify-between w-full h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Left Side: Pulsing logo block */}
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-teal-500/20 dark:bg-teal-400/20 animate-pulse" />
              <div className="w-24 h-5 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            </div>

            {/* Center Side: Desktop links skeleton (hidden on mobile) */}
            <div className="hidden md:flex gap-6 items-center">
              <div className="w-72 h-8 rounded-lg bg-teal-500/10 dark:bg-teal-400/10 border border-teal-500/20 dark:border-teal-400/20 animate-pulse" />
            </div>

            {/* Right Side Actions: Pulsing circle (desktop) or pulsing square (mobile) */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Desktop Profile Avatar Pulsing Circle */}
              <div className="hidden md:block w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
              
              {/* Mobile Hamburger Pulsing Square Block */}
              <div className="md:hidden w-9 h-9 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Left: Brand Logo */}
            <Link href="/" className="text-2xl font-bold tracking-tight text-teal-700 dark:text-teal-400 flex items-center gap-2">
              <Coffee className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              Nook<span className="text-emerald-600 dark:text-emerald-400">Finder</span>
            </Link>

            {/* Center: Desktop Route Links */}
            <div className="hidden md:flex gap-6 items-center">
              {currentRoutes.map((route) => {
                const isActive = pathname === route.path;
                return (
                  <motion.div key={route.path} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link 
                      href={route.path} 
                      className={`font-medium text-sm transition-colors flex items-center gap-1.5 ${
                        isActive
                          ? 'text-teal-700 dark:text-teal-400 font-semibold' 
                          : 'text-slate-655 hover:text-teal-700 dark:text-slate-350 dark:hover:text-teal-400'
                      }`}
                    >
                      {route.icon && <route.icon className="w-4.5 h-4.5 opacity-70" />}
                      <span>{route.name}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              {/* Theme Toggle Button */}
              <button 
                onClick={toggleTheme}
                className="p-1.5 sm:p-2 rounded-lg text-slate-550 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900 transition-colors"
                aria-label="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
              </button>

              {/* Desktop-only Session Actions */}
              {session ? (
                <button 
                  onClick={() => setProfileOpen(true)}
                  className="hidden md:flex w-9 h-9 rounded-full overflow-hidden border border-teal-700/20 dark:border-teal-400/20 hover:ring-2 hover:ring-teal-700/50 dark:hover:ring-teal-400/50 transition-all items-center justify-center bg-slate-100 dark:bg-slate-800"
                  aria-label="Profile Settings"
                >
                  {session.user.image ? (
                    <img src={session.user.image} alt={session.user.name || "Profile"} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-5 h-5 text-slate-500" />
                  )}
                </button>
              ) : (
                <Link 
                  href="/sign-in" 
                  className={`hidden md:inline-flex px-3 py-1.5 text-xs md:px-4 md:py-2 md:text-sm font-semibold rounded-lg whitespace-nowrap ${themeMap.primaryBg} ${themeMap.primaryBgHover} text-white dark:text-slate-950 transition-all duration-200`}
                >
                  Sign In
                </Link>
              )}

              {/* Mobile Hamburger Toggle Button */}
              <button 
                onClick={toggleMobileMenu}
                className="md:hidden p-1.5 sm:p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors text-slate-655 dark:text-slate-400"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        )}

        {/* Mobile Slide-out Menu Panel & Backdrop */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Backdrop fade */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={toggleMobileMenu}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
              />

              {/* Sliding Menu Panel */}
              <motion.div
                variants={drawerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="fixed inset-y-0 right-0 w-full max-w-xs h-screen z-50 p-6 shadow-2xl bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between md:hidden"
              >
                <div className="space-y-6">
                  {/* Header Row of Drawer */}
                  <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Navigation</span>
                    <button 
                      onClick={toggleMobileMenu}
                      className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:text-slate-505 dark:hover:text-slate-300 transition-colors cursor-pointer"
                      aria-label="Close Menu"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Authenticated User Account Card */}
                  {session && (
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-5 flex items-center gap-4">
                      {session.user.image ? (
                        <img 
                          src={session.user.image} 
                          alt={session.user.name || "User Avatar"} 
                          className="w-12 h-12 rounded-full border border-teal-500/20 object-cover" 
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full border border-teal-500/20 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-505">
                          <User className="w-6 h-6" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{session.user.name}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{session.user.email}</p>
                      </div>
                    </div>
                  )}

                  {/* Mobile Navigation Links */}
                  <div className="space-y-3.5">
                    {currentRoutes.map((route) => {
                      const isActive = pathname === route.path;
                      return (
                        <Link 
                          key={route.path} 
                          href={route.path}
                          onClick={toggleMobileMenu}
                          className={`flex items-center gap-2.5 transition-colors ${
                            isActive
                              ? 'text-base font-bold text-teal-700 dark:text-teal-400' 
                              : 'text-base font-medium text-slate-600 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400 duration-200'
                          }`}
                        >
                          {route.icon && <route.icon className="w-5 h-5 opacity-85 text-teal-600 dark:text-teal-400" />}
                          <span>{route.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile Bottom Actions (Edit Profile / Sign Out or Sign In) */}
                {session ? (
                  <div className="space-y-3 pt-5 border-t border-slate-200 dark:border-slate-800 my-5">
                    <button 
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setProfileOpen(true);
                      }}
                      className="w-full py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold text-xs flex items-center justify-center gap-2 text-slate-700 dark:text-slate-300 transition-colors"
                    >
                      <Settings className="w-4 h-4 text-slate-500" />
                      Edit Profile
                    </button>
                    
                    <button 
                      onClick={handleSignOut}
                      className="w-full py-3 px-4 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-955/20 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="border-t border-slate-200 dark:border-slate-800 my-5 pt-5">
                    <Link 
                      href="/sign-in" 
                      onClick={toggleMobileMenu}
                      className="block w-full py-3 text-center text-sm font-semibold rounded-xl bg-teal-700 hover:bg-teal-800 text-white dark:bg-teal-400 dark:hover:bg-teal-500 dark:text-slate-950 transition-all duration-200"
                    >
                      Sign In
                    </Link>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav>

      {/* Shared Profile Drawer */}
      <ProfileDrawer isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}
