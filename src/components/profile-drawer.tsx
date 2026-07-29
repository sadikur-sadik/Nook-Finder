'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Upload, LogOut, User, Camera, Loader2, Save } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { theme as themeMap } from '@/agent/theme';
import { toast } from 'react-toastify';

type ProfileDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function ProfileDrawer({ isOpen, onClose }: ProfileDrawerProps) {
  const { data: session, refetch } = authClient.useSession();
  const [username, setUsername] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setUsername(session.user.name || '');
      setAvatarUrl(session.user.image || '');
    }
  }, [session]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error("ImgBB API key is missing. Check NEXT_PUBLIC_IMGBB_API_KEY in environment.");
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
        const imageUrl = data.data.url;
        setAvatarUrl(imageUrl);
        toast.success("Avatar uploaded successfully!");
      } else {
        throw new Error(data.error?.message || "Upload failed");
      }
    } catch (error: any) {
      toast.error(`Image upload failed: ${error.message || error}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!username.trim()) {
      toast.error("Username cannot be empty");
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await authClient.updateUser({
        name: username,
        image: avatarUrl,
      });
      
      if (error) {
        toast.error(error.message || "Failed to update profile");
      } else {
        toast.success("Profile updated successfully!");
        refetch();
        onClose();
      }
    } catch (err: any) {
      toast.error(`Error updating profile: ${err.message || err}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success("Signed out successfully!");
            onClose();
          },
          onError: (ctx) => {
            toast.error(ctx.error.message || "Failed to sign out");
          }
        }
      });
    } catch (err: any) {
      toast.error("Error signing out");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50 cursor-pointer"
          />

          {/* Sliding Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className={`fixed right-0 top-0 bottom-0 w-full sm:w-[400px] z-55 ${themeMap.glassDrawer} ${themeMap.border} border-l flex flex-col`}
          >
            {/* Header */}
            <div className={`p-6 border-b ${themeMap.border} flex justify-between items-center`}>
              <h3 className="text-xl font-bold tracking-tight">Your Profile</h3>
              <button 
                onClick={onClose}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              {/* Avatar section */}
              <div className="flex flex-col items-center space-y-4">
                <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-teal-700/20 dark:border-teal-400/20 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {avatarUrl ? (
                    <img 
                      src={avatarUrl} 
                      alt={username || "User avatar"} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-16 h-16 text-slate-400" />
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white">
                      <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                  )}
                </div>

                <label className="cursor-pointer group flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline">
                  <Camera className="w-4 h-4" />
                  <span>Change Photo</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageChange} 
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              </div>

              {/* Form fields */}
              <div className="space-y-5">
                <div>
                  <label className="text-xs text-slate-700 dark:text-slate-350 font-semibold block mb-2">Email Address</label>
                  <input 
                    type="email" 
                    value={session?.user?.email || ''} 
                    disabled 
                    className="w-full px-4 py-3 bg-slate-50 text-slate-500 dark:bg-slate-900/50 dark:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-xl text-sm cursor-not-allowed opacity-75 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-500 dark:text-slate-450 mt-1">Contact your admin to change your email</p>
                </div>

                <div>
                  <label className="text-xs text-slate-700 dark:text-slate-300 font-semibold block mb-2">Display Name</label>
                  <input 
                    type="text" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter name"
                    className="w-full px-4 py-3 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 border border-slate-200 dark:border-slate-800 focus:border-teal-700 dark:focus:border-teal-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700/20 dark:focus:ring-teal-400/20 text-sm font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className={`p-6 border-t ${themeMap.border} space-y-3`}>
              <button 
                onClick={handleSave}
                disabled={saving || uploading}
                className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 ${themeMap.primaryBg} ${themeMap.primaryBgHover} transition-colors focus:outline-none focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 disabled:opacity-50`}
              >
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Save Changes
              </button>
              <button 
                onClick={handleSignOut}
                className="w-full py-3.5 px-4 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 font-semibold text-sm flex items-center justify-center gap-2 transition-colors focus:outline-none"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
