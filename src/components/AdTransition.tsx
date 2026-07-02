import React, { useEffect, useState } from "react";
import { Sparkles, ArrowRight, ShieldCheck, Mail, CheckCircle } from "lucide-react";
import { motion } from "motion/react";

interface AdTransitionProps {
  onComplete: () => void;
  title?: string;
  duration?: number; // In seconds
}

export default function AdTransition({ onComplete, title = "Analyzing Speech Architecture...", duration = 6 }: AdTransitionProps) {
  const [progress, setProgress] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const currentProgress = Math.min((elapsed / (duration * 1000)) * 10000) / 100;
      setProgress(currentProgress);

      if (elapsed >= duration * 1000) {
        clearInterval(interval);
        onComplete();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [duration, onComplete]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => {
        setEmail("");
      }, 2000);
    }
  };

  return (
    <div id="ad-transition-root" className="min-h-screen bg-neutral-900 text-neutral-100 flex flex-col items-center justify-center p-6 select-none">
      <div className="max-w-lg w-full flex flex-col gap-8 text-center">
        {/* Progress header */}
        <div className="flex flex-col items-center gap-3">
          <span className="text-xs uppercase tracking-widest text-neutral-500 font-mono animate-pulse">
            Vocalise Engine State
          </span>
          <h2 className="text-xl font-serif text-neutral-100 font-medium">
            {title}
          </h2>

          {/* Progress bar */}
          <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden mt-2 border border-neutral-700/50">
            <div
              className="bg-white h-full transition-all duration-75 ease-linear rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-neutral-500 mt-1">
            Analyzing phonetics, syntactic variety, and rhetorical persuasiveness ({Math.round(progress)}%)
          </span>
        </div>

        {/* Ad Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-neutral-950 border border-neutral-800 rounded-2xl p-8 text-left relative overflow-hidden"
        >
          {/* Subtle decoration */}
          <div className="absolute right-0 top-0 w-32 h-32 bg-neutral-800 rounded-full blur-3xl opacity-20 pointer-events-none" />

          <div className="inline-flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-400 font-mono px-2 py-0.5 rounded-full mb-4">
            <Sparkles className="w-3 h-3 text-neutral-300" /> PROMOTION
          </div>

          <h3 className="text-lg font-serif font-semibold text-neutral-200 mb-1 leading-tight">
            Unlock Vocalise Pro Executive
          </h3>
          <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
            Get unlimited real-time speaking exercises, complete full HR-evaluation trails, and access custom feedback dashboards built by Ivy League phonetics experts.
          </p>

          <div className="border-t border-neutral-800/80 pt-5 mt-2">
            {!subscribed ? (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
                <label className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                  Subscribe to weekly speech newsletters & free tips
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your Gmail"
                      className="w-full pl-9 pr-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-neutral-600 transition"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-neutral-100 hover:bg-neutral-200 text-neutral-950 font-medium text-xs px-4 rounded-lg flex items-center gap-1 shrink-0 transition cursor-pointer"
                  >
                    Subscribe <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center gap-2.5 bg-neutral-900 border border-neutral-800 p-3 rounded-lg text-green-400">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span className="text-xs font-medium">Thank you! Subscribed to Vocalise executive weekly tips.</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Feature benefits list */}
        <div className="flex items-center justify-center gap-6 text-neutral-500 text-[10px] font-mono tracking-wide uppercase">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> HIPAA SECURE
          </div>
          <div>•</div>
          <div>GEMINI 3.5 POWERED</div>
          <div>•</div>
          <div>100% PRIVATE SPEECH</div>
        </div>
      </div>
    </div>
  );
}
