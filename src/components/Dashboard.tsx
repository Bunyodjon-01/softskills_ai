import React from "react";
import { User, ActiveModule } from "../types";
import { Play, Mic, MessageSquare, Award, ArrowRight, Sparkles, Flame, User as UserIcon } from "lucide-react";
import { motion } from "motion/react";

interface DashboardProps {
  user: User;
  onSelectModule: (module: ActiveModule) => void;
  onLogout: () => void;
}

export default function Dashboard({ user, onSelectModule, onLogout }: DashboardProps) {
  return (
    <div id="dashboard-root" className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col transition-colors duration-200">
      {/* Navigation Header */}
      <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 py-4 px-8 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-serif font-semibold text-lg tracking-tight text-neutral-900 dark:text-white">
            vocalise.ai
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-neutral-100 dark:bg-neutral-800 px-3 py-1.5 rounded-full border border-neutral-200 dark:border-neutral-750">
            <UserIcon className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
            <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
              @{user.username}
            </span>
          </div>

          <button
            onClick={onLogout}
            className="text-xs text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition underline cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Hero Welcome Row */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 font-bold tracking-wide uppercase mb-1">
              Welcome back, {user.name}
            </div>
            <h1 className="text-3xl font-serif text-neutral-950 dark:text-white tracking-tight font-medium">
              Ready to refine your spoken leadership?
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Configured for <span className="text-neutral-900 dark:text-neutral-200 font-bold">{user.role}</span> track exercises.
            </p>
          </div>

          <div className="flex gap-4">
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/20 flex items-center justify-center">
                <Flame className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <div className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase font-bold tracking-wider">Daily Streak</div>
                <div className="text-sm font-semibold text-neutral-900 dark:text-white">3 Days</div>
              </div>
            </div>

            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/20 flex items-center justify-center">
                <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase font-bold tracking-wider">Level Progress</div>
                <div className="text-sm font-semibold text-neutral-900 dark:text-white">Level 4 (Executive)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* A) Presentation Module Card */}
          <motion.div
            whileHover={{ y: -4 }}
            className="group bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-xs flex flex-col h-[320px] justify-between cursor-pointer transition-all duration-300 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700"
            onClick={() => onSelectModule("presentation")}
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Play className="w-5 h-5 pl-0.5" />
              </div>
              <h3 className="text-lg font-serif font-semibold text-neutral-900 dark:text-white mb-2">
                Presentation Masterclass
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Generate tailored industry-specific presentation topics. Prepare under strict timers, record your speech, and undergo a rigorous Live Q&A audience grill session evaluated across four rubrics.
              </p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-[11px] font-bold tracking-wider text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors uppercase">
                Custom prep • Live Q&A
              </span>
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white group-hover:translate-x-1 transition-all" />
            </div>
          </motion.div>

          {/* B) Interview Module Card */}
          <motion.div
            whileHover={{ y: -4 }}
            className="group bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-xs flex flex-col h-[320px] justify-between cursor-pointer transition-all duration-300 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700"
            onClick={() => onSelectModule("interview")}
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Mic className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-serif font-semibold text-neutral-900 dark:text-white mb-2">
                Multimodal HR Simulation
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Face a simulated Senior Tech Recruiter. Test your ability to verbally justify and explain solutions while simultaneously inputting code, architectural charts, or structural plans in real-time.
              </p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-[11px] font-bold tracking-wider text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors uppercase">
                Voice + Code Panel
              </span>
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white group-hover:translate-x-1 transition-all" />
            </div>
          </motion.div>

          {/* C) Colleague Chat Card */}
          <motion.div
            whileHover={{ y: -4 }}
            className="group bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-xs flex flex-col h-[320px] justify-between cursor-pointer transition-all duration-300 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700"
            onClick={() => onSelectModule("chat")}
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-serif font-semibold text-neutral-900 dark:text-white mb-2">
                Watercooler Colleague Chat
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                A casual workplace coffee break environment. Discuss project timelines, review design iterations, or trade industry insights with a warm, supportive colleague in full spoken dialogue.
              </p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-[11px] font-bold tracking-wider text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors uppercase">
                Conversational • Casual
              </span>
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white group-hover:translate-x-1 transition-all" />
            </div>
          </motion.div>
        </div>

        {/* Pro Tip Callout Card */}
        <div className="bg-neutral-900 dark:bg-neutral-850 text-neutral-100 dark:text-neutral-200 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mt-4">
          <div className="max-w-xl">
            <span className="bg-neutral-800 dark:bg-neutral-750 text-neutral-300 text-[10px] font-mono uppercase tracking-wider px-2 py-1 rounded-md">
              AI Coach Insight
            </span>
            <p className="text-sm mt-3 text-neutral-300 dark:text-neutral-200 leading-relaxed">
              "Great speakers rely heavily on <strong>rhythmical pauses</strong> rather than filler vocabulary like 'um' or 'like'. Speak with intention, structure your notes, and maintain high clarity."
            </p>
          </div>
          <div className="text-neutral-400 text-xs font-serif italic shrink-0">
            — Vocalise Rubric Team
          </div>
        </div>
      </main>
    </div>
  );
}
