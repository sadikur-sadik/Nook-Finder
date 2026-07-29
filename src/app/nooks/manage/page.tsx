'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, Variants } from 'motion/react';
import { toast } from 'react-toastify';
import { 
  Plus,
  Trash2,
  Edit,
  Eye,
  Star,
  Calendar,
  AlertTriangle,
  FolderOpen,
  DollarSign,
  Loader2,
  Upload,
  Camera,
  X
} from 'lucide-react';
import { theme as themeMap } from "@/agent/theme";
import { authClient } from "@/lib/auth-client";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import { ManageNookSkeleton } from '@/components/skeletons';

// Interfaces
interface FeeConfiguration {
  type: "none" | "hourly" | "daily" | "weekly" | "monthly";
  amount?: number;
  currency?: string;
}

interface NookDocument {
  _id: string;
  name: string;
  type: string;
  address: string;
  noiseLevel: string;
  outletDensity: string;
  wifiSpeed: number;
  openingTime: string;
  closingTime: string;
  foodAvailable: boolean;
  vibe: string;
  description: string;
  imageUrl: string;
  timezone: string;
  fees: FeeConfiguration;
  userId: string;
  userName: string;
  userEmail: string;
  createdAt: string;
  rating?: number;
  status?: "Public" | "Draft";
}

export default function ManageNooksPage() {
  const router = useRouter();
  const { data: session, isPending: authLoading } = authClient.useSession();

  // Data fetching and deletion states
  const [nooks, setNooks] = useState<NookDocument[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [nookToDelete, setNookToDelete] = useState<NookDocument | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Edit modal states
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [nookToEdit, setNookToEdit] = useState<NookDocument | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<NookDocument>>({});
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);

  const handleEditClick = (nook: NookDocument) => {
    setNookToEdit(nook);
    setEditFormData({
      ...nook,
      fees: nook.fees || { type: "none" }
    });
    setEditModalOpen(true);
  };

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error("ImgBB API key is missing. Check NEXT_PUBLIC_IMGBB_API_KEY in environment.");
      return;
    }

    setUploadingImage(true);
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
        setEditFormData(prev => ({ ...prev, imageUrl }));
        toast.success("Image uploaded successfully!");
      } else {
        throw new Error(data.error?.message || "Failed to upload image.");
      }
    } catch (error: any) {
      console.error("Cover image upload failed:", error);
      toast.error(error.message || "Failed to upload cover image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nookToEdit) return;
    setIsSaving(true);

    try {
      const res = await fetch(`/api/nooks?id=${nookToEdit._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editFormData)
      });

      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`"${editFormData.name}" updated successfully!`);
        // Update local state dynamically
        setNooks(prev => prev.map(nook => nook._id === nookToEdit._id ? { ...nook, ...editFormData } as NookDocument : nook));
        setEditModalOpen(false);
        setNookToEdit(null);
      } else {
        throw new Error(result.error || "Could not update nook in database.");
      }
    } catch (error: any) {
      console.error("Update error:", error);
      toast.error(error.message || "An error occurred during update.");
    } finally {
      setIsSaving(false);
    }
  };
  // Authentication Redirect
  useEffect(() => {
    if (!authLoading && !session) {
      toast.warning("Please sign in to manage your workspaces.");
      router.push('/sign-in');
    }
  }, [session, authLoading, router]);

  // Fetch User-owned workspaces
  useEffect(() => {
    const fetchSessionAndData = async () => {
      if (!session) return;
      setLoading(true);
      try {
        const res = await fetch('/api/nooks/user-owned', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (!res.ok) {
          if (res.status === 401) {
            throw new Error("Authentication session expired.");
          }
          throw new Error("Failed to load your workspaces.");
        }

        const result = await res.json();
        if (result.success) {
          setNooks(result.data || []);
        } else {
          throw new Error(result.error || "Failed to load workspaces.");
        }
      } catch (error: any) {
        console.error("Error loading manage nooks:", error);
        toast.error(error.message || "Failed to connect to the backend server.");
      } finally {
        setLoading(false);
      }
    };

    if (session) {
      fetchSessionAndData();
    }
  }, [session]);

  // Delete Request Handler
  const handleDeleteConfirm = async () => {
    if (!nookToDelete) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/nooks?id=${nookToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const result = await res.json();

      if (res.ok && result.success) {
        toast.success(`"${nookToDelete.name}" deleted successfully!`);
        // Remove item from local state dynamically
        setNooks(prev => prev.filter(nook => nook._id !== nookToDelete._id));
        setDeleteModalOpen(false);
        setNookToDelete(null);
      } else {
        throw new Error(result.error || "Could not delete nook from database.");
      }
    } catch (error: any) {
      console.error("Deletion error:", error);
      toast.error(error.message || "An error occurred during deletion.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Helper date formatter
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Variants for staggered container list
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  // Check if loading or user session is absent
  if (authLoading || (!session && !authLoading)) {
    return (
      <div className={`min-h-screen ${themeMap.background} flex items-center justify-center`}>
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-teal-600 dark:text-teal-400" />
          <p className="text-sm font-semibold text-slate-500">Checking session credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${themeMap.background} ${themeMap.text} transition-colors duration-200 flex flex-col`}>
      
      {/* Shared Navigation Navbar */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-10 space-y-8">
        
        {/* Header Breadcrumbs & Action Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-100/50 dark:bg-slate-900/30 p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/40">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              Manage Your Submitted Workspaces
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update, manage, delete, or check visitor parameters on workspaces mapped under your account.
            </p>
          </div>
          <Link
            href="/items/add"
            className={`px-4 py-2.5 rounded-xl text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-teal-700/10 cursor-pointer ${themeMap.primaryBg} ${themeMap.primaryBgHover}`}
          >
            <Plus className="w-4 h-4" />
            Add Another Nook
          </Link>
        </div>

        {/* Dynamic Card Rows Section */}
        {loading ? (
          <ManageNookSkeleton />
        ) : nooks.length === 0 ? (
          // Empty State Layout
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6"
          >
            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400 dark:text-slate-500 mb-4">
              <FolderOpen className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No Workspaces Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-450 max-w-sm mb-6">
              You haven't uploaded or mapped any workspaces yet. Build your first workspace record now!
            </p>
            <Link
              href="/items/add"
              className={`px-5 py-2.5 rounded-xl text-white text-xs font-semibold shadow-md transition-colors ${themeMap.primaryBg} ${themeMap.primaryBgHover}`}
            >
              Map a New Nook
            </Link>
          </motion.div>
        ) : (
          // Cards Stack (Responsive Rows)
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-4"
          >
            {nooks.map((nook) => {
              // Dynamic billing badge logic
              const hasFees = nook.fees && nook.fees.type && nook.fees.type !== "none";
              let pricingBadgeText = "Free Workspace";
              if (hasFees) {
                const amount = nook.fees.amount ?? 0;
                const currency = nook.fees.currency ? nook.fees.currency.toUpperCase() : "USD";
                const typeLabel = nook.fees.type === "hourly" ? "hourly" 
                                : nook.fees.type === "daily" ? "daily"
                                : nook.fees.type === "weekly" ? "weekly"
                                : nook.fees.type === "monthly" ? "monthly"
                                : nook.fees.type;
                pricingBadgeText = `$${amount} ${currency} / ${typeLabel}`;
              }

              // Status check
              const nookStatus = nook.status || "Public";

              return (
                <motion.div
                  key={nook._id}
                  variants={itemVariants}
                  className={`p-5 rounded-2xl border ${themeMap.border} ${themeMap.surface} shadow-sm hover:shadow-md transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-5`}
                >
                  {/* Left Side: Thumbnail & Details */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    
                    {/* Fixed Size Cover Image Thumbnail */}
                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden flex-shrink-0 border border-slate-200/50 dark:border-slate-800/50 shadow-inner">
                      <img 
                        src={nook.imageUrl || "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=600&auto=format&fit=crop"} 
                        alt={nook.name} 
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details Column */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                          {nook.name}
                        </h3>
                        {/* Workspace Type badge */}
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          {nook.type}
                        </span>
                      </div>

                      {/* Date & Rating Metadata */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 opacity-70" />
                          <span>Added {formatDate(nook.createdAt)}</span>
                        </span>
                        
                        <span className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{nook.rating ? `★ ${nook.rating}` : "Not Rated"}</span>
                        </span>
                      </div>

                      {/* Status and Pricing Badges row */}
                      <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                        
                        {/* Status Pill Badge */}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          nookStatus === "Public"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/40"
                            : "bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400 border-slate-200/50 dark:border-slate-700/40"
                        }`}>
                          {nookStatus}
                        </span>

                        {/* Pricing Indicator Badge */}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          hasFees
                            ? "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/40"
                            : "bg-teal-50 text-teal-700 dark:bg-teal-950/20 dark:text-teal-400 border-teal-200/50 dark:border-teal-800/40"
                        }`}>
                          {pricingBadgeText}
                        </span>

                      </div>
                    </div>

                  </div>

                  {/* Right Side: Interactive Action Buttons */}
                  <div className="flex items-center gap-2 self-end md:self-auto flex-wrap">
                    
                    {/* View Details */}
                    <Link
                      href={`/nooks/${nook._id}`}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="View Public Details"
                    >
                      <Eye className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      <span className="hidden sm:inline">Details</span>
                    </Link>

                    {/* Edit Option */}
                    <button
                      onClick={() => handleEditClick(nook)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Edit Workspace parameters"
                    >
                      <Edit className="w-3.5 h-3.5 text-indigo-650 dark:text-indigo-400" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>

                    {/* Delete Option */}
                    <button
                      onClick={() => {
                        setNookToDelete(nook);
                        setDeleteModalOpen(true);
                      }}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-50 hover:bg-red-100 dark:bg-red-950/25 dark:hover:bg-red-950/40 text-red-650 dark:text-red-400 transition-colors flex items-center gap-1.5 cursor-pointer"
                      title="Delete Workspace listing"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>

                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

      </main>

      {/* Footer component */}
      <Footer />

      {/* Custom Deletion Overlay Confirmation Modal */}
      <AnimatePresence>
        {deleteModalOpen && nookToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!isDeleting) setDeleteModalOpen(false);
              }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Dialog Prompt Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
                transition: { type: "spring", stiffness: 300, damping: 25 }
              }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative w-full max-w-md p-6 rounded-3xl ${themeMap.surface} border ${themeMap.border} shadow-2xl space-y-6 z-10`}
            >
              
              {/* Alert Icon & Heading */}
              <div className="flex gap-4 items-start">
                <div className="p-3 bg-red-100 dark:bg-red-950/40 rounded-2xl text-red-600 dark:text-red-450 flex-shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Confirm Workspace Deletion
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Are you sure you want to permanently remove this nook? This action is irreversible and deletes all details from NookFinder.
                  </p>
                </div>
              </div>

              {/* Nook Details Preview */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <img 
                  src={nookToDelete.imageUrl} 
                  alt={nookToDelete.name} 
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">{nookToDelete.name}</span>
                  <span className="text-[10px] text-slate-400 block truncate">{nookToDelete.address}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDeleteConfirm}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-750 text-white font-bold text-xs shadow-lg shadow-red-700/10 transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Listing
                    </>
                  )}
                </button>
              </div>

            </motion.div>

          </div>
        )}

        {/* Custom Edit Overlay Confirmation Modal */}
        {editModalOpen && nookToEdit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!isSaving && !uploadingImage) setEditModalOpen(false);
              }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Dialog Form Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
                transition: { type: "spring", stiffness: 300, damping: 25 }
              }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 rounded-3xl ${themeMap.surface} border ${themeMap.border} shadow-2xl z-10 flex flex-col space-y-6 scrollbar-thin`}
            >
              
              {/* Header */}
              <div className="flex items-center justify-between border-b pb-4 border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Edit Workspace Listing
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Update any of the metadata values mapped to this workspace.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleEditSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Left Column */}
                  <div className="space-y-4">
                    
                    {/* Cover Image Selector Preview */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        Cover Image
                      </label>
                      <div className="relative group w-full aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 shadow-inner flex flex-col items-center justify-center">
                        {editFormData.imageUrl ? (
                          <img 
                            src={editFormData.imageUrl} 
                            alt="Cover Preview" 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center text-slate-400 text-xs">No Cover Image Selected</div>
                        )}
                        
                        {/* Upload Loader overlay */}
                        {uploadingImage && (
                          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center text-white">
                            <Loader2 className="w-6 h-6 animate-spin text-teal-400" />
                          </div>
                        )}

                        {/* Camera upload overlay trigger */}
                        {!uploadingImage && (
                          <label 
                            htmlFor="cover-image-upload"
                            className="absolute bottom-3 right-3 bg-black/60 hover:bg-black/80 text-white p-2 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition-colors backdrop-blur-sm"
                          >
                            <Camera className="w-4 h-4" />
                            <span>Upload Image</span>
                          </label>
                        )}
                        <input 
                          type="file" 
                          id="cover-image-upload"
                          accept="image/*"
                          onChange={handleCoverImageUpload}
                          className="hidden" 
                        />
                      </div>
                    </div>

                    {/* Image URL text input */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        Or Cover Image URL
                      </label>
                      <input
                        type="url"
                        required
                        value={editFormData.imageUrl || ''}
                        onChange={(e) => setEditFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                        placeholder="https://example.com/cover-image.jpg"
                      />
                    </div>

                    {/* Workspace Specifications fields */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                          Noise Level
                        </label>
                        <select
                          value={editFormData.noiseLevel || 'moderate'}
                          onChange={(e) => setEditFormData(prev => ({ ...prev, noiseLevel: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                        >
                          <option value="quiet">Quiet</option>
                          <option value="moderate">Moderate</option>
                          <option value="loud">Loud</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                          Outlet Density
                        </label>
                        <select
                          value={editFormData.outletDensity || 'medium'}
                          onChange={(e) => setEditFormData(prev => ({ ...prev, outletDensity: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                          WiFi (Mbps)
                        </label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={editFormData.wifiSpeed || ''}
                          onChange={(e) => setEditFormData(prev => ({ ...prev, wifiSpeed: Number(e.target.value) }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                          placeholder="e.g. 50"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                          Timezone
                        </label>
                        <input
                          type="text"
                          required
                          value={editFormData.timezone || 'UTC'}
                          onChange={(e) => setEditFormData(prev => ({ ...prev, timezone: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                          placeholder="e.g. UTC, GMT+6"
                        />
                      </div>
                    </div>

                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        Workspace Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editFormData.name || ''}
                        onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                        placeholder="Nook Name"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                          Type
                        </label>
                        <select
                          value={editFormData.type || 'cafe'}
                          onChange={(e) => setEditFormData(prev => ({ ...prev, type: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                        >
                          <option value="cafe">Cafe</option>
                          <option value="library">Library</option>
                          <option value="coworking">Coworking</option>
                          <option value="hotel-lobby">Hotel Lobby</option>
                          <option value="public-space">Public Space</option>
                          <option value="other">Other Space</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                          Vibe
                        </label>
                        <input
                          type="text"
                          value={editFormData.vibe || ''}
                          onChange={(e) => setEditFormData(prev => ({ ...prev, vibe: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                          placeholder="e.g. Cozy & Quiet"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        Address Location
                      </label>
                      <input
                        type="text"
                        required
                        value={editFormData.address || ''}
                        onChange={(e) => setEditFormData(prev => ({ ...prev, address: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                        placeholder="Street Address"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        Description
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={editFormData.description || ''}
                        onChange={(e) => setEditFormData(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none resize-none"
                        placeholder="Description..."
                      />
                    </div>

                    {/* Operational parameters */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                          Opening Time
                        </label>
                        <input
                          type="time"
                          required
                          value={editFormData.openingTime || ''}
                          onChange={(e) => setEditFormData(prev => ({ ...prev, openingTime: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                          Closing Time
                        </label>
                        <input
                          type="time"
                          required
                          value={editFormData.closingTime || ''}
                          onChange={(e) => setEditFormData(prev => ({ ...prev, closingTime: e.target.value }))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/50 dark:focus:ring-teal-400/50 transition-all outline-none"
                        />
                      </div>
                    </div>

                    {/* Food Toggle */}
                    <div className="flex items-center gap-3 pt-2">
                      <input
                        type="checkbox"
                        id="edit-food-available"
                        checked={editFormData.foodAvailable || false}
                        onChange={(e) => setEditFormData(prev => ({ ...prev, foodAvailable: e.target.checked }))}
                        className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-teal-500"
                      />
                      <label htmlFor="edit-food-available" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Food / Beverages Available
                      </label>
                    </div>

                  </div>

                </div>

                {/* Fees Configuration Block */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Billing / Pricing Configuration
                  </h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Pricing Scheme
                      </label>
                      <select
                        value={editFormData.fees?.type || 'none'}
                        onChange={(e) => setEditFormData(prev => ({
                          ...prev,
                          fees: {
                            ...(prev.fees || { type: "none" }),
                            type: e.target.value as any
                          }
                        }))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/55 dark:focus:ring-teal-400/55 transition-all outline-none"
                      >
                        <option value="none">Free Workspace</option>
                        <option value="hourly">Hourly Billing</option>
                        <option value="daily">Daily Flat Fee</option>
                        <option value="weekly">Weekly Subscription</option>
                        <option value="monthly">Monthly Subscription</option>
                      </select>
                    </div>

                    {editFormData.fees?.type && editFormData.fees.type !== 'none' && (
                      <>
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            Rate / Amount
                          </label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={editFormData.fees.amount ?? ''}
                            onChange={(e) => setEditFormData(prev => ({
                              ...prev,
                              fees: {
                                ...(prev.fees || { type: "none" }),
                                amount: Number(e.target.value)
                              }
                            }))}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/55 dark:focus:ring-teal-400/55 transition-all outline-none"
                            placeholder="e.g. 10"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            Currency Symbol
                          </label>
                          <input
                            type="text"
                            required
                            value={editFormData.fees.currency || 'USD'}
                            onChange={(e) => setEditFormData(prev => ({
                              ...prev,
                              fees: {
                                ...(prev.fees || { type: "none" }),
                                currency: e.target.value
                              }
                            }))}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-teal-700/55 dark:focus:ring-teal-400/55 transition-all outline-none"
                            placeholder="e.g. USD, EUR"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => setEditModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving || uploadingImage}
                    className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-750 text-white font-bold text-xs shadow-lg shadow-teal-700/10 transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Saving Updates...
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        Save Listing
                      </>
                    )}
                  </button>
                </div>

              </form>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
