import React, { useState, useEffect } from "react";
import { User } from "../types";
import { ArrowLeft, Sparkles, Mic, MicOff, MessageSquare, ShieldAlert, Wifi, Coffee, HelpCircle, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { useGeminiLive } from "../hooks/useGeminiLive";

interface ChatModuleProps {
  user: User;
  onBackToDashboard: () => void;
}

const TOPICS_LIST = [
  {
    title: "Vibe Coding vs Traditional Architecting",
    desc: "Discussing how rapid AI agents modify classic Scrum deadlines, user story definitions, and system quality control.",
  },
  {
    title: "Product Launch Strategy and Hype Cycle",
    desc: "Sarah wants a strict Q4 launch. Michael is worried about performance scaling, and Elena thinks the checkout flow is confusing.",
  },
  {
    title: "Remote Work Morale & Team Bonding",
    desc: "Brainstorming a hybrid offsite meeting that satisfies the finance spreadsheet and isn't painfully awkward.",
  }
];

export default function ChatModule({ user, onBackToDashboard }: ChatModuleProps) {
  const [phase, setPhase] = useState<"intro" | "chatting" | "evaluation">("intro");
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(0);

  const {
    isActive,
    status,
    error,
    startSession,
    stopSession,
    sendText,
  } = useGeminiLive();

  // Sync session state to phase transitions
  useEffect(() => {
    if (isActive && phase === "intro") {
      setPhase("chatting");
    }
  }, [isActive, phase]);

  const activeTopic = TOPICS_LIST[selectedTopicIdx];

  // Suggestions of talking points to keep dialogue going
  const suggestions = [
    `"What are your thoughts on this, Sarah? Can we make Q4?"`,
    `"Michael, from a tech standpoint, is it actually scalable?"`,
    `"Elena, do you think our users will find this interface intuitive?"`
  ];

  const handleSuggestionClick = (text: string) => {
    if (isActive) {
      sendText(text);
    }
  };

  return (
    <div id="chat-module-root" className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 py-4 px-8 flex justify-between items-center shrink-0">
        <button
          onClick={() => {
            stopSession();
            onBackToDashboard();
          }}
          className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white font-medium transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Exit Colleague Chat
        </button>
        <div className="flex items-center gap-2">
          <Coffee className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />
          <span className="text-xs font-mono font-bold tracking-wider text-neutral-900 dark:text-neutral-100 uppercase">
            Hallway coffee break
          </span>
        </div>
      </header>

      {/* 1. Intro Page */}
      {phase === "intro" && (
        <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12 flex flex-col justify-center animate-fadeIn">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-sm">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 mb-6">
              <Coffee className="w-5 h-5" />
            </div>

            <h2 className="text-2xl font-serif text-neutral-950 dark:text-white tracking-tight font-medium mb-3">
              Office Watercooler Discussion Lounge
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mb-6">
              Skip traditional 1-on-1 chats. Step into an active discussion loop with <strong>three distinct colleague personas</strong> simultaneously! You'll never feel lonely or laggy. Discuss key professional problems tailored for a <strong className="text-neutral-800 dark:text-neutral-200">{user.role}</strong>.
            </p>

            {/* Choose Topic section */}
            <div className="mb-6 p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-xl border border-neutral-200 dark:border-neutral-800">
              <label className="block text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-3">
                Select Main Discussion Topic
              </label>
              <div className="space-y-2">
                {TOPICS_LIST.map((topic, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedTopicIdx(idx)}
                    className={`w-full text-left p-3 rounded-lg border text-xs transition cursor-pointer ${
                      selectedTopicIdx === idx
                        ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 border-neutral-900 dark:border-neutral-100 shadow-xs"
                        : "bg-white dark:bg-neutral-850 border-neutral-200 dark:border-neutral-750 text-neutral-800 dark:text-neutral-250 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    }`}
                  >
                    <div className="font-semibold mb-0.5">{topic.title}</div>
                    <div className={`text-[11px] ${selectedTopicIdx === idx ? "text-neutral-300 dark:text-neutral-600" : "text-neutral-500"}`}>
                      {topic.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2 mb-6">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              id="btn-start-chat"
              onClick={async () => {
                await startSession("colleague", activeTopic.title, user.role);
              }}
              disabled={status === "connecting"}
              className="w-full py-3.5 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {status === "connecting" ? "Entering Coffee Room..." : "Join Watercooler Chat"}
            </button>
          </div>
        </main>
      )}

      {/* 2. Active Chat Room */}
      {phase === "chatting" && (
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 flex flex-col justify-between overflow-hidden">
          
          {/* Main Topic Card */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-xs shrink-0 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div className="space-y-1">
              <span className="bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 text-[9px] font-mono font-bold tracking-widest px-2.5 py-1 rounded-md uppercase">
                COFFEE BREAK TOPIC
              </span>
              <h3 className="text-base font-serif font-semibold text-neutral-950 dark:text-white mt-1.5">
                {activeTopic.title}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {activeTopic.desc}
              </p>
            </div>
            {status === "connecting" && (
              <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-3 py-1.5 rounded-full text-amber-700 dark:text-amber-400 text-[10px] font-mono shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>CONNECTING...</span>
              </div>
            )}
            {status === "connected" && (
              <div className="flex items-center gap-1.5 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900 px-3 py-1.5 rounded-full text-green-700 dark:text-green-400 text-[10px] font-mono shrink-0">
                <Wifi className="w-3 h-3 animate-pulse" />
                <span>GROUP COFFEE LINK</span>
              </div>
            )}
            {(status === "disconnected" || status === "error" || error) && (
              <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-3 py-1.5 rounded-full text-red-700 dark:text-red-400 text-[10px] font-mono shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                <span>DISCONNECTED {error ? `(${error})` : ''}</span>
              </div>
            )}
          </div>

          {/* Group Panel Avatars (3 AI Colleagues) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            
            {/* Sarah (PM) */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex flex-col items-center text-center shadow-2xs relative">
              <div className="absolute top-3 right-3 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-[9px] font-mono text-neutral-400">Sarah</span>
              </div>
              <div className="w-11 h-11 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs mb-3 border border-blue-100">
                S
              </div>
              <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">Sarah</h4>
              <p className="text-[10px] text-neutral-400 font-medium">Project Manager</p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-2 leading-relaxed">
                "Energetic and focused. Keeps discussions realistic regarding deadlines and business value."
              </p>
            </div>

            {/* Michael (Tech Lead) */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex flex-col items-center text-center shadow-2xs relative">
              <div className="absolute top-3 right-3 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-[9px] font-mono text-neutral-400">Michael</span>
              </div>
              <div className="w-11 h-11 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xs mb-3 border border-amber-100">
                M
              </div>
              <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">Michael</h4>
              <p className="text-[10px] text-neutral-400 font-medium">Tech Lead</p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-2 leading-relaxed">
                "Technical enthusiast. Challenges implementation speed, test coverages, and core scalability."
              </p>
            </div>

            {/* Elena (UI Designer) */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex flex-col items-center text-center shadow-2xs relative">
              <div className="absolute top-3 right-3 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
                <span className="text-[9px] font-mono text-neutral-400">Elena</span>
              </div>
              <div className="w-11 h-11 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center font-bold text-xs mb-3 border border-pink-100">
                E
              </div>
              <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">Elena</h4>
              <p className="text-[10px] text-neutral-400 font-medium">Product Designer</p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-2 leading-relaxed">
                "Warm & UX oriented. Considers the human element, friction steps, and brand layout elegance."
              </p>
            </div>

          </div>

          {/* Core Voice Visualizer & Loop Box */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-sm flex-1 flex flex-col items-center justify-center space-y-6">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-28 h-28 bg-neutral-950/5 dark:bg-white/5 rounded-full animate-ping duration-1000" />
              <div className="absolute w-20 h-20 bg-neutral-950/10 dark:bg-white/10 rounded-full animate-pulse duration-700" />
              <div className="w-14 h-14 rounded-full bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 flex items-center justify-center shadow-lg relative z-10">
                <Mic className="w-5 h-5 animate-pulse" />
              </div>
            </div>

            <div className="text-center space-y-1">
              <h4 className="text-sm font-serif font-semibold text-neutral-900 dark:text-white">
                Live Group Conversation Active
              </h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-md mx-auto leading-relaxed">
                Just chat normally! The live feed coordinates your verbal thoughts, passing them to Sarah, Michael, or Elena seamlessly without lag. They will reply to you and each other.
              </p>
            </div>

            {/* Quick-reply suggestions */}
            <div className="w-full pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-[9px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest block mb-2 text-center">
                Click to prompt specific colleague:
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {suggestions.map((suggestionText, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(suggestionText)}
                    className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-400 text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white text-xs px-3 py-2 rounded-xl transition cursor-pointer text-left leading-relaxed font-medium hover:bg-neutral-100 dark:hover:bg-neutral-700/80"
                  >
                    {suggestionText}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer actions */}
          <div className="mt-6 flex flex-col items-center gap-3">
            <button
              onClick={() => {
                stopSession();
                setPhase("evaluation");
              }}
              className="py-3 px-8 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl uppercase tracking-wider transition shadow-sm cursor-pointer flex items-center gap-1.5"
            >
              <MicOff className="w-4 h-4" /> Disconnect Coffee Loop
            </button>
            <span className="text-[10px] font-mono text-neutral-400">
              The conversation runs in memory and is discarded after disconnect
            </span>
          </div>

        </main>
      )}

      {/* 3. Evaluation summary phase */}
      {phase === "evaluation" && (
        <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12 flex flex-col justify-center animate-fadeIn">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-sm text-center space-y-6">
            <CheckCircle2 className="w-12 h-12 text-neutral-950 dark:text-white mx-auto animate-bounce" />
            <h2 className="text-2xl font-serif font-bold text-neutral-950 dark:text-white tracking-tight">
              Coffee Discussion Finished
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
              You've successfully chatted with Sarah, Michael, and Elena on the hallway topic. Good practice balancing professional flow with peer relations.
            </p>

            <div className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200/60 dark:border-neutral-700 p-5 rounded-xl text-left space-y-3 max-w-md mx-auto">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">WATERCOOLER INSIGHT</span>
              <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                Sharing quick technical insights while actively acknowledging product design priorities is the golden standard for cross-functional alignment.
              </p>
            </div>

            <div className="pt-4 flex gap-4">
              <button
                onClick={() => {
                  setPhase("intro");
                }}
                className="flex-1 py-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-bold text-xs rounded-xl uppercase tracking-wider transition cursor-pointer text-center"
              >
                Start New Coffee Break
              </button>
              <button
                onClick={onBackToDashboard}
                className="px-6 py-3 bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 font-bold text-xs rounded-xl uppercase tracking-wider border border-neutral-200 dark:border-neutral-700 transition cursor-pointer"
              >
                Dashboard
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
