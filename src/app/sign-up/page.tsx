'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Eye, 
  EyeOff, 
  Upload, 
  User, 
  Mail, 
  Lock, 
  Loader2, 
  Coffee, 
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { theme as themeMap } from '@/agent/theme';
import { toast } from 'react-toastify';

export default function SignUpPage() {
  const router = useRouter();

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  // UI helper states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  // Avatar upload handler for ImgBB
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error("ImgBB API key is missing in your environment configuration.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setAvatarUrl(data.data.url);
        toast.success("Avatar image uploaded to ImgBB successfully!");
      } else {
        throw new Error(data.error?.message || "Upload failed");
      }
    } catch (error: any) {
      toast.error(`Image upload failed: ${error.message || error}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation checks
    if (!name.trim()) {
      toast.error("Display Name is required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authClient.signUp.email({
        email,
        password,
        name,
        image: avatarUrl || undefined,
        callbackURL: "/"
      });

      if (error) {
        toast.error(error.message || "Registration failed. Try again.");
      } else {
        toast.success("Account created successfully! Welcome to NookFinder.");
        router.push('/');
      }
    } catch (err: any) {
      toast.error(`Registration failed: ${err.message || err}`);
    } finally {
      setLoading(false);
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
            Create an account to browse and share cozy remote workspaces.
          </p>
        </div>

        {/* Signup Container (Custom Styled Card) */}
        <div className={`${themeMap.surface} border ${themeMap.border} rounded-2xl shadow-xl p-8`}>
          <form onSubmit={handleSignUp} className="space-y-6">
            
            {/* ImgBB Avatar Selection */}
            <div className="flex flex-col items-center space-y-3">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-teal-700/20 dark:border-teal-400/20 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                {avatarUrl ? (
                  <img 
                    src={avatarUrl} 
                    alt="Uploaded avatar preview" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-12 h-12 text-slate-400" />
                )}
                {uploading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                )}
              </div>

              <label className="cursor-pointer group flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline">
                <Upload className="w-3.5 h-3.5" />
                <span>Choose Profile Image</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>

            {/* Username field */}
            <div className="space-y-2">
              <label className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Username</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 flex-shrink-0" />
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="john_doe"
                  className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-teal-700/50 dark:focus:border-teal-400/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:focus:ring-teal-400/20 text-sm text-slate-800 dark:text-slate-100 font-medium"
                  required
                />
              </div>
            </div>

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
              <label className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Password</label>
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
              <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5 text-slate-400" /> Minimum 8 characters
              </p>
            </div>

            {/* Confirm Password field */}
            <div className="space-y-2">
              <label className="text-xs text-slate-500 dark:text-slate-400 font-semibold block">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 flex-shrink-0" />
                <input 
                  type={showConfirmPassword ? "text" : "password"} 
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-3 bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-teal-700/50 dark:focus:border-teal-400/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:focus:ring-teal-400/20 text-sm text-slate-800 dark:text-slate-100 font-medium"
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 focus:outline-none text-slate-400 hover:text-slate-650 dark:hover:text-slate-200"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button 
              type="submit" 
              disabled={loading || uploading}
              className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 ${themeMap.primaryBg} ${themeMap.primaryBgHover} transition-colors focus:outline-none focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 disabled:opacity-50`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Account
            </button>

          </form>
        </div>

        {/* Sign In Link */}
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link href="/sign-in" className="font-semibold text-teal-700 dark:text-teal-400 hover:underline">
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}
