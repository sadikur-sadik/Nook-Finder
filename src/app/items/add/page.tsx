'use client';

import { useState, useRef, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, Variants } from 'motion/react';
import { toast } from 'react-toastify';
import { theme as themeMap } from '@/agent/theme';
import { 
  Wifi, 
  Zap, 
  Volume2, 
  Clock, 
  Utensils, 
  Upload, 
  Trash2, 
  ArrowLeft, 
  Store, 
  MapPin, 
  Info,
  Loader2,
  DollarSign,
  Globe,
  Sparkles
} from 'lucide-react';
import { authClient } from '@/lib/auth-client';

interface FeeConfiguration {
  type: "none" | "hourly" | "daily" | "weekly" | "monthly";
  amount?: number;
  currency?: string;
}

interface NookFormState {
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
  feeType: "none" | "hourly" | "daily" | "weekly" | "monthly";
  feeAmount: string;
  feeCurrency: string;
}

const ALLOWED_TYPES = ["Café", "Library", "Coworking", "Hotel Lobby", "Public Space"];
const ALLOWED_NOISE_LEVELS = ["Quiet", "Moderate", "Vibrant"];
const ALLOWED_OUTLET_DENSITIES = ["Abundant", "Moderate", "Sparse"];

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "America/Chicago",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Tokyo",
  "Asia/Singapore",
  "Australia/Sydney"
];

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "INR", symbol: "₹" },
  { code: "AED", symbol: "د.إ" },
  { code: "CAD", symbol: "$" },
  { code: "AUD", symbol: "$" }
];

export default function AddNookPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: session } = authClient.useSession();

  const [formData, setFormData] = useState<NookFormState>({
    name: '',
    type: 'Café',
    address: '',
    noiseLevel: 'Quiet',
    outletDensity: 'Abundant',
    wifiSpeed: 100,
    openingTime: '08:00',
    closingTime: '18:00',
    foodAvailable: false,
    vibe: '',
    description: '',
    imageUrl: '',
    timezone: 'UTC',
    feeType: 'none',
    feeAmount: '',
    feeCurrency: 'USD'
  });

  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // AI Generator States
  const [roughIdea, setRoughIdea] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleMagicFill = async () => {
    setIsGenerating(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      const token = (session as any)?.session?.token || (session as any)?.token;
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('/api/ai/generate-description', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          roughIdea,
          selectedTags
        })
      });

      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Failed to generate description");
        setIsGenerating(false);
        return;
      }

      const { vibe, description } = data;
      if (!vibe || !description) {
        toast.error("Invalid response from generator");
        setIsGenerating(false);
        return;
      }

      // Simulate typing over exactly 1.5 seconds
      const targetVibe = vibe;
      const targetDesc = description;
      const duration = 1500; // 1.5s
      const startTime = performance.now();

      const animateTyping = (time: number) => {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const currentVibe = targetVibe.slice(0, Math.floor(targetVibe.length * progress));
        const currentDesc = targetDesc.slice(0, Math.floor(targetDesc.length * progress));

        setFormData(prev => ({
          ...prev,
          vibe: currentVibe,
          description: currentDesc
        }));

        if (progress < 1) {
          requestAnimationFrame(animateTyping);
        } else {
          setIsGenerating(false);
          toast.success("Magic Description generated successfully!");
        }
      };

      requestAnimationFrame(animateTyping);

    } catch (err) {
      console.error("Magic fill error:", err);
      toast.error("Failed to connect to description generator");
      setIsGenerating(false);
    }
  };

  // Stagger variants for form fields
  const formContainerVariants: Variants = {
    hidden: { opacity: 0, y: 30, scale: 0.98 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        duration: 0.5, 
        type: 'spring', 
        staggerChildren: 0.05 
      } 
    }
  };

  const fieldVariants: Variants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'wifiSpeed') {
      setFormData(prev => ({ ...prev, [name]: Number(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Image Upload Logic via ImgBB
  const uploadImage = async (file: File) => {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error("ImgBB API key is missing. Please set NEXT_PUBLIC_IMGBB_API_KEY.");
      return;
    }

    setIsUploading(true);
    const data = new FormData();
    data.append('image', file);

    try {
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: 'POST',
        body: data
      });

      const result = await response.json();

      if (result.success && result.data?.url) {
        setFormData(prev => ({ ...prev, imageUrl: result.data.url }));
        toast.success("Image uploaded successfully!");
      } else {
        toast.error(result.error?.message || "Failed to upload image.");
      }
    } catch (err) {
      console.error("ImgBB upload error:", err);
      toast.error("Network error occurred during image upload.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      uploadImage(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      uploadImage(files[0]);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, imageUrl: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Form Submission
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    // Core Validations
    if (!formData.name.trim()) return toast.error("Please enter a nook name.");
    if (!formData.address.trim()) return toast.error("Please enter the physical address.");
    if (formData.wifiSpeed < 0) return toast.error("Wi-Fi speed cannot be negative.");
    if (!formData.vibe.trim()) return toast.error("Please write a short vibe summary.");
    if (!formData.description.trim()) return toast.error("Please provide a details description.");
    if (!formData.imageUrl) return toast.error("Please upload a nook cover image.");
    if (!formData.timezone) return toast.error("Please select an operational timezone.");

    // Validate and construct Fees structure
    let feesPayload: FeeConfiguration = { type: 'none' };
    if (formData.feeType !== 'none') {
      const amountNum = Number(formData.feeAmount);
      if (formData.feeAmount.trim() === '' || isNaN(amountNum) || amountNum < 0) {
        return toast.error("Please enter a valid positive number for the fee amount.");
      }
      if (!formData.feeCurrency) {
        return toast.error("Please select a currency.");
      }
      feesPayload = {
        type: formData.feeType,
        amount: amountNum,
        currency: formData.feeCurrency
      };
    }

    setIsSubmitting(true);

    const payload = {
      name: formData.name,
      type: formData.type,
      address: formData.address,
      noiseLevel: formData.noiseLevel,
      outletDensity: formData.outletDensity,
      wifiSpeed: formData.wifiSpeed,
      openingTime: formData.openingTime,
      closingTime: formData.closingTime,
      foodAvailable: formData.foodAvailable,
      vibe: formData.vibe,
      description: formData.description,
      imageUrl: formData.imageUrl,
      timezone: formData.timezone,
      fees: feesPayload
    };

    try {
      let nextJsSuccess = false;
      try {
        const nextJsResponse = await fetch('/api/nooks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (nextJsResponse.status === 201) {
          nextJsSuccess = true;
          toast.success("Nook saved to local Next.js session database!");
        } else {
          const resJson = await nextJsResponse.json();
          toast.error(`Local session DB error: ${resJson.error || 'Failed to save'}`);
        }
      } catch (err) {
        console.error("Local session DB error:", err);
        toast.error("Network error: Failed to save to local session database.");
      }

      let backendSuccess = false;
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json'
        };
        const tokenRes = await fetch('/api/auth/token').catch(() => null);
        const tokenData = tokenRes && tokenRes.ok ? await tokenRes.json().catch(() => null) : null;
        const token = tokenData?.token;
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const backendResponse = await fetch(`${process.env.BACKEND_URL}/api/nooks`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
          credentials: 'include'
        });
        if (backendResponse.status === 201) {
          backendSuccess = true;
          toast.success("Nook saved to NookFinder-Backend MongoDB!");
        } else {
          const resJson = await backendResponse.json();
          toast.error(`NookFinder-Backend DB error: ${resJson.error || 'Failed to save'}`);
        }
      } catch (err) {
        console.error("NookFinder-Backend DB error:", err);
        toast.error("Network error: NookFinder-Backend is offline or unreachable. Data not saved.");
      }

      if (backendSuccess || nextJsSuccess) {
        router.push('/nooks');
      }
    } catch (err) {
      console.error("Submission error:", err);
      toast.error("An error occurred during submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`min-h-screen ${themeMap.background} py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200`}>
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Back Link */}
        <div className="flex items-center">
          <button 
            onClick={() => router.back()} 
            className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Directory
          </button>
        </div>

        {/* Form Container */}
        <motion.div
          variants={formContainerVariants}
          initial="hidden"
          animate="visible"
          className={`p-6 sm:p-10 rounded-3xl ${themeMap.surface} border ${themeMap.border} shadow-xl relative overflow-hidden`}
        >
          {/* Header */}
          <div className="border-b border-slate-100 dark:border-slate-800 pb-6 mb-8 space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Map a New Study/Work Nook
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              List quiet workspaces, public study halls, or cafes offering high-speed Wi-Fi and power outlet infrastructure.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* AI Vibe & Description Magic Generator Panel */}
            <div className="bg-teal-50/50 dark:bg-slate-900 border border-teal-100 dark:border-slate-800 p-5 rounded-2xl mb-8 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400 animate-pulse" />
                <h3 className="text-sm font-bold tracking-wide uppercase text-slate-800 dark:text-slate-200">
                  AI Vibe & Description Generator
                </h3>
              </div>
              
              <div className="space-y-3">
                {/* Tag Selection Grid */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Select Vibe Tags
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {["🤫 Quiet Instrumental", "🔌 Power Everywhere", "🌿 Indoor Plants", "☀️ Sunny Window", "☕ Premium Coffee"].map((tag) => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setSelectedTags(prev => prev.filter(t => t !== tag));
                            } else {
                              setSelectedTags(prev => [...prev, tag]);
                            }
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-teal-700 border-teal-700 text-white dark:bg-teal-400 dark:border-teal-400 dark:text-slate-950"
                              : "bg-white border-slate-200 text-slate-600 hover:border-teal-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rough description input */}
                <div className="space-y-1.5">
                  <label htmlFor="roughIdea" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Roughly describe the space (Optional)
                  </label>
                  <input
                    type="text"
                    id="roughIdea"
                    value={roughIdea}
                    onChange={(e) => setRoughIdea(e.target.value)}
                    placeholder="e.g. A cozy corner in a bustling cafe, great pastries"
                    className="w-full px-4 py-2.5 rounded-xl border bg-white text-slate-800 border-slate-200 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 dark:placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  />
                </div>

                {/* Submit button */}
                <div className="flex justify-end pt-1">
                  <motion.button
                    type="button"
                    onClick={handleMagicFill}
                    disabled={isGenerating}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`${themeMap.accentBg} ${themeMap.accentBgHover} text-white font-bold py-2 px-5 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 text-xs shadow-md`}
                  >
                    {isGenerating ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        >
                          <Sparkles className="w-4 h-4 text-white" />
                        </motion.div>
                        <span>Generating Magic...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Magic Fill Description</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
            
            {/* Grid layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Left Column: Core Description & Media */}
              <div className="space-y-6">
                
                {/* Nook Name */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    Nook Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. The Library Conservatory, Focus Café"
                    className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 border-slate-200 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 dark:placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  />
                </motion.div>

                {/* Nook Type */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label htmlFor="type" className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    Workspace Type
                  </label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  >
                    {ALLOWED_TYPES.map(type => (
                      <option key={type} value={type} className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">{type}</option>
                    ))}
                  </select>
                </motion.div>

                {/* Physical Address */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label htmlFor="address" className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    Physical Address
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="e.g. 54 High Street, West End, London"
                    className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 border-slate-200 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 dark:placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  />
                </motion.div>

                {/* Vibe Overview */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label htmlFor="vibe" className="text-xs font-bold uppercase tracking-wider text-slate-750 dark:text-slate-300">
                    Vibe Catchphrase
                  </label>
                  <input
                    type="text"
                    id="vibe"
                    name="vibe"
                    required
                    value={formData.vibe}
                    onChange={handleInputChange}
                    placeholder="e.g. High ceilings, sunlit conservatory, classical background playlist"
                    className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 border-slate-200 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 dark:placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  />
                </motion.div>

                {/* Description */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label htmlFor="description" className="text-xs font-bold uppercase tracking-wider text-slate-750 dark:text-slate-300">
                    Comprehensive Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    required
                    rows={4}
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe seating availability, light levels, ease of access, and general productivity environment..."
                    className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 border-slate-200 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 dark:placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium resize-none"
                  />
                </motion.div>

                {/* Custom Drag & Drop ImgBB Upload Pipeline */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                    Workspace Media (Cover Image)
                  </span>
                  
                  {!formData.imageUrl ? (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[160px] ${
                        isDragging 
                          ? 'border-teal-500 bg-teal-500/5' 
                          : 'border-slate-300 dark:border-slate-800 hover:border-teal-500 hover:bg-slate-50/50 dark:hover:bg-slate-900/50'
                      }`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept="image/*" 
                        className="hidden" 
                      />
                      
                      {isUploading ? (
                        <div className="space-y-2 text-teal-650 dark:text-teal-405">
                          <Loader2 className="w-8 h-8 animate-spin mx-auto text-teal-600 dark:text-teal-450" />
                          <p className="text-xs font-semibold">Uploading to ImgBB...</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full w-12 h-12 flex items-center justify-center mx-auto text-slate-500 dark:text-slate-400">
                            <Upload className="w-5 h-5" />
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-450">
                            <span className="font-semibold text-teal-700 dark:text-teal-400">Click to upload</span> or drag and drop
                          </div>
                          <p className="text-[10px] text-slate-400">PNG, JPG or WEBP up to 5MB</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative rounded-2xl overflow-hidden aspect-video border border-slate-200 dark:border-slate-800 shadow-inner group">
                      <img 
                        src={formData.imageUrl} 
                        alt="Nook preview" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={removeImage}
                          className="p-3 bg-red-650 text-white hover:bg-red-700 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center"
                          aria-label="Remove image"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>

              </div>

              {/* Right Column: Amenities, Operational Hours & Pricing */}
              <div className="space-y-6">

                {/* Noise Level */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label htmlFor="noiseLevel" className="text-xs font-bold uppercase tracking-wider text-slate-705 dark:text-slate-350 flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-blue-500" />
                    Noise Level (Filters Prep)
                  </label>
                  <select
                    id="noiseLevel"
                    name="noiseLevel"
                    value={formData.noiseLevel}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  >
                    {ALLOWED_NOISE_LEVELS.map(level => (
                      <option key={level} value={level} className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">{level}</option>
                    ))}
                  </select>
                </motion.div>

                {/* Outlet Density */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label htmlFor="outletDensity" className="text-xs font-bold uppercase tracking-wider text-slate-705 dark:text-slate-350 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    Outlet Density (Filters Prep)
                  </label>
                  <select
                    id="outletDensity"
                    name="outletDensity"
                    value={formData.outletDensity}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  >
                    {ALLOWED_OUTLET_DENSITIES.map(density => (
                      <option key={density} value={density} className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">{density}</option>
                    ))}
                  </select>
                </motion.div>

                {/* Wi-Fi Speed */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label htmlFor="wifiSpeed" className="text-xs font-bold uppercase tracking-wider text-slate-705 dark:text-slate-350 flex items-center gap-1.5">
                    <Wifi className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    Average Wi-Fi Speed (Mbps)
                  </label>
                  <input
                    type="number"
                    id="wifiSpeed"
                    name="wifiSpeed"
                    required
                    min={0}
                    value={formData.wifiSpeed}
                    onChange={handleInputChange}
                    placeholder="e.g. 150"
                    className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 border-slate-200 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 dark:placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  />
                </motion.div>

                {/* Operational Hours */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                    Workday Hours (Sortable Time Prep)
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-450 block mb-1">Opening Time</span>
                      <input
                        type="time"
                        name="openingTime"
                        required
                        value={formData.openingTime}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 border-slate-200 dark:border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-450 block mb-1">Closing Time</span>
                      <input
                        type="time"
                        name="closingTime"
                        required
                        value={formData.closingTime}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 border-slate-200 dark:border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                      />
                    </div>
                  </div>
                </motion.div>

                {/* Timezone Selector */}
                <motion.div variants={fieldVariants} className="space-y-2">
                  <label htmlFor="timezone" className="text-xs font-bold uppercase tracking-wider text-slate-705 dark:text-slate-350 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-sky-500" />
                    Operational Timezone
                  </label>
                  <select
                    id="timezone"
                    name="timezone"
                    required
                    value={formData.timezone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 border-slate-200 dark:border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  >
                    {TIMEZONES.map(tz => (
                      <option key={tz} value={tz} className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">{tz}</option>
                    ))}
                  </select>
                </motion.div>

                {/* Food Available */}
                <motion.div 
                  variants={fieldVariants} 
                  className={`p-4 rounded-xl border ${themeMap.border} bg-slate-50/40 dark:bg-slate-900/30 flex items-center justify-between gap-4`}
                >
                  <div className="flex gap-3 items-center">
                    <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-650 dark:text-slate-400">
                      <Utensils className="w-4 h-4 text-emerald-600 dark:text-emerald-450" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-sm font-bold text-slate-800 dark:text-white block">Food & Beverages</span>
                      <span className="text-[10px] text-slate-405 dark:text-slate-405">Does this venue sell food, snacks, or drinks?</span>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      name="foodAvailable" 
                      checked={formData.foodAvailable}
                      onChange={handleInputChange}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 rounded-full peer peer-focus:ring-2 peer-focus:ring-teal-500/25 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-700 dark:peer-checked:bg-teal-400"></div>
                  </label>
                </motion.div>

                {/* Pricing & Host Fees Section */}
                <motion.div variants={fieldVariants} className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-850">
                  <div className="space-y-1">
                    <label htmlFor="feeType" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Pricing Model
                    </label>
                    <p className="text-[10px] text-slate-400">Set a workspace fee to help cover table space during busy hours.</p>
                  </div>
                  <select
                    id="feeType"
                    name="feeType"
                    value={formData.feeType}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 border-slate-200 dark:border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                  >
                    <option value="none" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Free Space (No Fee)</option>
                    <option value="hourly" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Hourly Rate</option>
                    <option value="daily" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Daily Pass</option>
                    <option value="weekly" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Weekly Package</option>
                    <option value="monthly" className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">Monthly Workspace Package</option>
                  </select>

                  <AnimatePresence initial={false}>
                    {formData.feeType !== 'none' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="grid grid-cols-2 gap-4 overflow-hidden"
                      >
                        <div className="space-y-2">
                          <label htmlFor="feeAmount" className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Amount
                          </label>
                          <input
                            type="number"
                            id="feeAmount"
                            name="feeAmount"
                            required
                            min={0}
                            value={formData.feeAmount}
                            onChange={handleInputChange}
                            placeholder="e.g. 10"
                            className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 border-slate-200 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 dark:placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                          />
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="feeCurrency" className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Currency
                          </label>
                          <select
                            id="feeCurrency"
                            name="feeCurrency"
                            value={formData.feeCurrency}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 rounded-xl border bg-white text-slate-800 dark:bg-slate-950 dark:text-slate-100 border-slate-200 dark:border-slate-800 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/25 outline-none transition-all text-sm font-medium"
                          >
                            {CURRENCIES.map(curr => (
                              <option key={curr.code} value={curr.code} className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">
                                {curr.code} ({curr.symbol})
                              </option>
                            ))}
                          </select>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

              </div>

            </div>

            {/* Submit Button */}
            <motion.div 
              variants={fieldVariants}
              className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-4"
            >
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-semibold text-sm transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="px-8 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-lg shadow-teal-700/20 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Publish Nook'
                )}
              </motion.button>
            </motion.div>

          </form>

        </motion.div>
        
      </div>
    </div>
  );
}
