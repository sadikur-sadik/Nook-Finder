'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  Loader2, 
  Coffee, 
  ArrowLeft
} from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { theme as themeMap } from '@/agent/theme';
import { toast } from 'react-toastify';

export default function SignInPage() {
  const router = useRouter();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // UI helper states
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!password) {
      toast.error("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
        callbackURL: "/"
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");
      } else {
        toast.success("Signed in successfully! Welcome back.");
        router.push('/');
      }
    } catch (err: any) {
      toast.error(`Sign in failed: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const { data, error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: "/"
      });

      if (error) {
        toast.error(error.message || "Failed to sign in with Google.");
      }
    } catch (err: any) {
      toast.error("Google sign in failed.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${themeMap.background} flex flex-col justify-center items-center py-12 px-6 transition-colors duration-200`}>
      
      {/* Return Home Link */}
      <Link 
        href="/" 
        className="absolute top-6 left-6 text-sm font-semibold text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-400 transition-colors flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="w-full max-w-md space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-2 text-3xl font-extrabold tracking-tight text-teal-700 dark:text-teal-400">
            <Coffee className="w-8 h-8 text-emerald-600 dark:text-emerald-400 animate-bounce" />
            Nook<span className="text-emerald-600 dark:text-emerald-400">Finder</span>
          </span>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Welcome back! Please sign in to access your dashboard.
          </p>
        </div>

        {/* Login Container (Custom Card) */}
        <div className={`${themeMap.surface} border ${themeMap.border} rounded-2xl shadow-xl p-8 space-y-6`}>
          
          <form onSubmit={handleSignIn} className="space-y-6">
            
            {/* Email field */}
            <div className="space-y-2">
              <label className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 flex-shrink-0" />
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="john@example.com"
                  className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-teal-700/50 dark:focus:border-teal-400/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:focus:ring-teal-400/20 text-sm text-slate-800 dark:text-slate-100 font-medium"
                  required
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Password</label>
                <Link href="#" className="text-[10px] text-teal-700 dark:text-teal-400 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 flex-shrink-0" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-3 bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-teal-700/50 dark:focus:border-teal-400/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:focus:ring-teal-400/20 text-sm text-slate-800 dark:text-slate-100 font-medium"
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 focus:outline-none text-slate-400 hover:text-slate-650 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button 
              type="submit" 
              disabled={loading}
              className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 ${themeMap.primaryBg} ${themeMap.primaryBgHover} transition-colors focus:outline-none focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 disabled:opacity-50`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign In
            </button>

          </form>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
            </div>
            <span className="relative px-3 bg-white dark:bg-slate-900 text-xs text-slate-400 uppercase tracking-widest font-semibold">Or</span>
          </div>

          {/* Google OAuth Login (Native SVG) */}
          <button 
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full py-3.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950/40 text-slate-700 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.92 3.04c.91-2.73 3.47-4.56 6.69-4.56z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.91c2.2-2.03 3.67-5.02 3.67-8.64z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.31 10.6c-.24-.72-.37-1.5-.37-2.3c0-.8.13-1.58.37-2.3L1.39 2.96C.5 4.77 0 6.8 0 8.9c0 2.1.5 4.13 1.39 5.94l3.92-3.04z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.76-2.91c-1.1.74-2.5 1.18-4.2 1.18-3.22 0-5.78-1.83-6.69-4.56L1.39 14.9C3.37 18.78 7.35 21.4 12 21.4z"
                />
              </svg>
            )}
            Sign In with Google
          </button>

        </div>

        {/* Sign Up Link */}
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          New to NookFinder?{' '}
          <Link href="/sign-up" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
            Create an Account
          </Link>
        </p>

      </div>
    </div>
  );
}
