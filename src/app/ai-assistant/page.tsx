'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { useTheme } from '@/app/providers';
import { theme as themeMap } from "@/agent/theme";
import { authClient } from "@/lib/auth-client";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/home/Footer";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: Date;
}

const SUGGESTED_PROMPTS = [
  "How do I book a nook and get a ticket?",
  "What are the etiquette rules for working in cafés?",
  "Why should I use NookFinder instead of working from home?"
];

export default function AIAssistantPage() {
  const { theme } = useTheme();
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content: "Hello! I am your NookFinder Concierge. How can I help you optimize your remote work setup today? Feel free to ask about booking workspaces, local cafe etiquette, or how to get the most out of NookFinder!",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auth Redirect Guard
  useEffect(() => {
    if (!isPending && !session) {
      toast.warn("Please sign in to access the AI Chat Assistant.");
      router.push("/sign-in?redirect=/ai-assistant");
    }
  }, [session, isPending, router]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Handle Send Message
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isGenerating) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsGenerating(true);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json"
      };

      // Retrieve JWT token from Better-Auth endpoint
      const tokenRes = await fetch('/api/auth/token').catch(() => null);
      const tokenData = tokenRes && tokenRes.ok ? await tokenRes.json().catch(() => null) : null;
      const token = tokenData?.token;
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Format conversation history to send to backend (excluding the new user message)
      const historyPayload = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      const res = await fetch(`${process.env.BACKEND_URL}/api/ai/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({ 
          history: historyPayload, 
          newMessage: text 
        }),
        credentials: "include"
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to obtain AI response.");
      }

      const data = await res.json();
      
      const conciergeMessage: ChatMessage = {
        id: `concierge-${Date.now()}`,
        role: 'model',
        content: data.response || "I apologize, but I encountered an empty response. Please try asking again.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, conciergeMessage]);
    } catch (err: any) {
      console.error("AI Chat Error:", err);
      toast.error(err.message || "Network Error: Unable to reach the AI assistant backend server.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  if (isPending || !session) {
    return (
      <div className={`min-h-screen ${themeMap.background} ${themeMap.text} flex items-center justify-center`}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
          <span className="text-sm font-bold opacity-75">Loading AI Session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${themeMap.background} ${themeMap.text} flex flex-col justify-between`}>
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-6 py-6 flex flex-col lg:flex-row gap-6 items-stretch">
        
        {/* SIDEBAR: Suggested Prompts & Details */}
        <aside className={`lg:w-80 rounded-2xl border ${themeMap.border} ${themeMap.surface} p-5 flex flex-col justify-between gap-6`}>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400">
              <Sparkles className="w-5 h-5" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider">Suggested Inquiries</h2>
            </div>
            
            <p className={`text-xs ${themeMap.textMuted} leading-relaxed`}>
              Click any of the pills below to automatically ask the Platform Concierge:
            </p>

            <div className="flex flex-col gap-2.5">
              {SUGGESTED_PROMPTS.map((promptText, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(promptText)}
                  disabled={isGenerating}
                  className={`w-full text-left p-3 rounded-xl border ${themeMap.border} hover:border-teal-500/50 bg-slate-50 hover:bg-teal-500/5 dark:bg-slate-950 dark:hover:bg-teal-500/10 text-xs font-semibold leading-relaxed transition-all cursor-pointer disabled:opacity-50 flex gap-2`}
                >
                  <HelpCircle className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0" />
                  <span>{promptText}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/40 text-[10px] leading-relaxed space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-450">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>COMMUNITY GUIDELINES</span>
            </div>
            <p className={themeMap.textMuted}>
              Once booked, passes must be confirmed on your Tickets dashboard. Please support hosts by observing library silence rules and purchasing items in partner cafés.
            </p>
          </div>
        </aside>

        {/* CHAT MESSAGING BOARD */}
        <section className={`flex-grow rounded-2xl border ${themeMap.border} ${themeMap.surface} flex flex-col justify-between overflow-hidden relative shadow-sm h-[600px] lg:h-auto`}>
          
          {/* Header */}
          <div className={`px-5 py-4 border-b ${themeMap.border} flex items-center gap-3 bg-slate-50/50 dark:bg-slate-950`}>
            <div className="p-2 bg-teal-500/10 dark:bg-teal-400/10 rounded-xl text-teal-700 dark:text-teal-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white leading-none">NookFinder Concierge</h2>
              <span className="text-[10px] text-emerald-500 font-bold block mt-1">● Online AI Assistant</span>
            </div>
          </div>

          {/* Messages Scroll Panel */}
          <div className="flex-grow overflow-y-auto p-5 space-y-4 select-text">
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 15, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 flex-shrink-0 mt-0.5 border border-slate-200 dark:border-slate-700">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                    )}
                    
                    <div className={`max-w-[75%] rounded-2xl p-4 text-xs font-medium leading-relaxed ${
                      isUser 
                        ? 'bg-teal-700 dark:bg-teal-500 text-white rounded-tr-none shadow-sm'
                        : `${themeMap.accentBg} text-white rounded-tl-none shadow-sm`
                    }`}>
                      {msg.content}
                    </div>

                    {isUser && (
                      <div className="p-1.5 bg-teal-500/10 rounded-lg text-teal-700 dark:text-teal-400 flex-shrink-0 mt-0.5 border border-teal-500/20">
                        <User className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Pulsing Typing Indicator */}
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start gap-3 justify-start"
              >
                <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 flex-shrink-0 mt-0.5 border border-slate-200 dark:border-slate-700">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className={`${themeMap.accentBg} text-white rounded-2xl rounded-tl-none p-4 flex items-center gap-1 shadow-sm`}>
                  <div className="w-1.5 h-1.5 bg-white/80 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-white/80 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-white/80 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Fixed Bottom Input Bar */}
          <form 
            onSubmit={handleSubmit}
            className={`px-5 py-4 border-t ${themeMap.border} bg-slate-50/50 dark:bg-slate-950 flex items-center gap-3`}
          >
            <input
              type="text"
              required
              disabled={isGenerating}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isGenerating ? "Concierge is typing..." : "Type your inquiry here..."}
              className={`flex-grow px-4 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border ${themeMap.border} text-slate-850 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:opacity-50`}
            />
            <button
              type="submit"
              disabled={isGenerating || !inputValue.trim()}
              className={`p-2.5 rounded-xl text-white transition-all shadow-md flex-shrink-0 cursor-pointer ${themeMap.primaryBg} ${themeMap.primaryBgHover} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </section>

      </main>

      <Footer />
    </div>
  );
}
