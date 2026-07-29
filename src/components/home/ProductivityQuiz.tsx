'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { theme as themeMap } from '@/agent/theme';
import { Coffee, Library, Sparkles, RotateCcw, ChevronRight } from 'lucide-react';

type Question = {
  question: string;
  options: {
    text: string;
    vibe: 'quiet' | 'cafe' | 'both';
  }[];
};

export default function ProductivityQuiz() {
  const quizQuestions: Question[] = [
    {
      question: "What noise level helps you focus best?",
      options: [
        { text: "Absolute silence—even quiet murmurs distract me", vibe: "quiet" },
        { text: "Ambient background hum—white noise fuels my focus", vibe: "cafe" }
      ]
    },
    {
      question: "How critical is immediate access to snacks & espresso?",
      options: [
        { text: "Essential—I need high-quality coffee and pastries nearby", vibe: "cafe" },
        { text: "Optional—a water bottle and simple workspace is fine", vibe: "quiet" }
      ]
    },
    {
      question: "Are you planning to take live microphone or video calls?",
      options: [
        { text: "Yes—I have zoom calls or standups scheduled", vibe: "cafe" },
        { text: "No—just solo deep focus, coding, or reading", vibe: "quiet" }
      ]
    }
  ];

  const [currentStep, setCurrentStep] = useState(0);
  const [scores, setScores] = useState({ quiet: 0, cafe: 0 });
  const [showResult, setShowResult] = useState(false);

  const handleAnswer = (vibe: 'quiet' | 'cafe' | 'both') => {
    // Tally score
    setScores(prev => ({
      ...prev,
      quiet: vibe === 'quiet' ? prev.quiet + 1 : prev.quiet,
      cafe: vibe === 'cafe' ? prev.cafe + 1 : prev.cafe
    }));

    if (currentStep < quizQuestions.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setShowResult(true);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setScores({ quiet: 0, cafe: 0 });
    setShowResult(false);
  };

  const getResult = () => {
    if (scores.quiet > scores.cafe) {
      return {
        title: "Silent Library Corner / Archives Room",
        desc: "You need a distraction-free, low-stimulus environment to achieve optimal deep work. Search for public reading libraries or quiet historical archive rooms.",
        icon: Library,
        color: "text-blue-750 dark:text-blue-400 bg-blue-100/50 dark:bg-blue-950/20"
      };
    } else if (scores.cafe > scores.quiet) {
      return {
        title: "Vibrant Work-Friendly Café / Espresso Spot",
        desc: "You thrive on ambient noise, visual action, and regular espresso refills. Look for spacious specialty coffee houses with long shared oak tables.",
        icon: Coffee,
        color: "text-amber-600 dark:text-amber-400 bg-amber-100/50 dark:bg-amber-950/20"
      };
    } else {
      return {
        title: "Hybrid Shared Study Lounge",
        desc: "You enjoy a balance of both! Seek out spacious community centers, greenhouse lobbies, or local co-working spaces containing separate silent zones and chat lounges.",
        icon: Sparkles,
        color: "text-teal-700 dark:text-teal-400 bg-teal-100/50 dark:bg-teal-950/20"
      };
    }
  };

  const result = getResult();
  const progressPercent = ((currentStep) / quizQuestions.length) * 100;

  return (
    <section className="py-16 md:py-24 max-w-3xl mx-auto px-6">
      
      {/* Quiz Container Card */}
      <div className={`p-8 md:p-12 rounded-3xl ${themeMap.surface} border ${themeMap.border} shadow-xl space-y-8`}>
        
        {/* Header info */}
        <div className="space-y-2 text-center">
          <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Find Your Vibe Match Today
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Answer a few quick questions to determine the ideal workspace atmosphere for your current tasks.
          </p>
        </div>

        {!showResult ? (
          <div className="space-y-6">
            
            {/* Custom animated progress bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <span>Progress</span>
                <span>Question {currentStep + 1} of {quizQuestions.length}</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent || 10}%` }}
                  transition={{ type: 'spring', damping: 20 }}
                  className="h-full bg-teal-700 dark:bg-teal-400"
                />
              </div>
            </div>

            {/* Sliding Question Frame */}
            <div className="min-h-[160px] flex items-center relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -50, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6 w-full"
                >
                  <h4 className="text-lg font-bold text-slate-850 dark:text-slate-100 leading-tight">
                    {quizQuestions[currentStep].question}
                  </h4>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {quizQuestions[currentStep].options.map((opt) => (
                      <button
                        key={opt.text}
                        onClick={() => handleAnswer(opt.vibe)}
                        className={`w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-700/50 dark:hover:border-teal-400/50 hover:bg-slate-50 dark:hover:bg-slate-900/40 text-sm text-slate-750 dark:text-slate-300 font-medium transition-all flex items-center justify-between group`}
                      >
                        <span>{opt.text}</span>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

          </div>
        ) : (
          /* Result Frame */
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center space-y-6"
          >
            {/* Complete progress bar */}
            <div className="w-full h-2 bg-teal-700 dark:bg-teal-400 rounded-full" />

            <div className="flex justify-center">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center ${result.color} animate-bounce`}>
                <result.icon className="w-10 h-10" />
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold text-teal-750 dark:text-teal-400 uppercase tracking-widest">
                Recommended Vibe:
              </span>
              <h4 className="text-xl font-black text-slate-900 dark:text-white">
                {result.title}
              </h4>
              <p className="text-xs text-slate-550 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                {result.desc}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <button
                onClick={handleReset}
                className="py-3 px-6 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Retake Quiz
              </button>
            </div>
          </motion.div>
        )}

      </div>
    </section>
  );
}
