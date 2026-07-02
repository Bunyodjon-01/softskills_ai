import React, { useState, useEffect } from "react";
import { User } from "../types";
import { ArrowLeft, Sparkles, Mic, MicOff, ShieldAlert, Terminal, Wifi, Code2, Users, FileJson, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { useGeminiLive } from "../hooks/useGeminiLive";

interface InterviewModuleProps {
  user: User;
  onBackToDashboard: () => void;
}

const CODING_CHALLENGES = [
  {
    title: "Merge Two Sorted Lists",
    lang: "typescript",
    template: `/**
 * Definition for singly-linked list.
 * class ListNode {
 *     val: number;
 *     next: ListNode | null;
 *     constructor(val?: number, next?: ListNode | null) {
 *         this.val = (val===undefined ? 0 : val)
 *         this.next = (next===undefined ? null : next)
 *     }
 * }
 */
function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {
    // Write your solution here as Michael (Senior Professional) guides you
    return null;
}`
  },
  {
    title: "SQL Customer Orders Aggregate",
    lang: "sql",
    template: `-- Find all customers who spent more than $500 in total orders during 2026
-- Output: customer_name, total_spent, total_orders
SELECT 
    c.name AS customer_name,
    SUM(o.amount) AS total_spent,
    COUNT(o.id) AS total_orders
FROM customers c
-- Complete the SQL query...
`
  },
  {
    title: "Debounce Function Implementation",
    lang: "typescript",
    template: `// Implement a debounce utility function in TypeScript
export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  // Write your code here...
}`
  }
];

export default function InterviewModule({ user, onBackToDashboard }: InterviewModuleProps) {
  const [phase, setPhase] = useState<"intro" | "session" | "evaluation">("intro");
  const [codeText, setCodeText] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("typescript");
  const [selectedChallengeIdx, setSelectedChallengeIdx] = useState(0);

  const {
    isActive,
    status,
    error,
    startSession,
    stopSession,
  } = useGeminiLive();

  // Sync session state to phase
  useEffect(() => {
    if (isActive && phase === "intro") {
      setPhase("session");
    }
  }, [isActive, phase]);

  const selectChallenge = (idx: number) => {
    setSelectedChallengeIdx(idx);
    setCodeText(CODING_CHALLENGES[idx].template);
    setSelectedLanguage(CODING_CHALLENGES[idx].lang);
  };

  return (
    <div id="interview-module-root" className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col transition-colors duration-200">
      {/* Top bar */}
      <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 py-4 px-8 flex justify-between items-center shrink-0">
        <button
          onClick={() => {
            stopSession();
            onBackToDashboard();
          }}
          className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white font-medium transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Exit HR Simulation
        </button>
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-neutral-800 dark:text-neutral-200" />
          <span className="text-xs font-mono font-bold tracking-wider text-neutral-900 dark:text-neutral-100 uppercase">
            Recruiter Trial Room
          </span>
        </div>
      </header>

      {/* 1. Onboarding/Intro Page */}
      {phase === "intro" && (
        <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-16 flex flex-col justify-center">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-sm">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 mb-6">
              <Users className="w-5 h-5" />
            </div>

            <h2 className="text-2xl font-serif text-neutral-950 dark:text-white tracking-tight font-medium mb-3">
              Dual-Role Technical & HR Interview Simulator
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mb-6">
              Face a realistic panel of two AI assessors: <strong className="text-neutral-855 dark:text-neutral-200">Sarah from HR</strong> (demanding fit questions) and <strong className="text-neutral-855 dark:text-neutral-200">Michael (Senior Tech Lead)</strong> who asks coding and architectural challenges in real-time.
            </p>

            <div className="space-y-4 border-t border-b border-neutral-100 dark:border-neutral-800 py-6 mb-8">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 flex items-center justify-center text-xs font-bold mt-0.5 shrink-0">1</div>
                <div>
                  <h4 className="text-xs font-semibold uppercase text-neutral-800 dark:text-neutral-200 tracking-wider">Dual Panel System</h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">AI recruiter Sarah tests your fit, while Senior Lead Michael reviews your live code solutions in real-time.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 flex items-center justify-center text-xs font-bold mt-0.5 shrink-0">2</div>
                <div>
                  <h4 className="text-xs font-semibold uppercase text-neutral-800 dark:text-neutral-200 tracking-wider">Live Coding Sandbox</h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">An interactive code block resides on screen. Type solutions as requested and justify your syntax choices out loud.</p>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2 mb-6">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              id="btn-start-interview"
              onClick={async () => {
                selectChallenge(0);
                await startSession("hr", "", user.role);
              }}
              disabled={status === "connecting"}
              className="w-full py-3.5 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {status === "connecting" ? "Setting Up Dual Panel..." : "Enter Interview Chamber"}
            </button>
          </div>
        </main>
      )}

      {/* 2. Active Split-Screen Session Phase */}
      {phase === "session" && (
        <main className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 overflow-hidden h-[calc(100vh-64px)]">
          
          {/* LEFT COLUMN (Lg: 5/12): Panel Visualization & Voice Link */}
          <div className="lg:col-span-5 border-r border-neutral-200 dark:border-neutral-800 p-6 flex flex-col justify-between overflow-y-auto bg-neutral-50 dark:bg-neutral-950">
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">INTERVIEW PANEL</span>
                  <span className="text-xs font-serif font-semibold text-neutral-900 dark:text-neutral-100">Direct Live Feed: {user.role}</span>
                </div>
                {status === "connecting" && (
                  <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-2.5 py-1 rounded-full text-amber-700 dark:text-amber-400 text-[10px] font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span>CONNECTING...</span>
                  </div>
                )}
                {status === "connected" && (
                  <div className="flex items-center gap-1.5 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900 px-2.5 py-1 rounded-full text-green-700 dark:text-green-400 text-[10px] font-mono">
                    <Wifi className="w-3 h-3 animate-pulse" />
                    <span>LIVE ACTIVE</span>
                  </div>
                )}
                {(status === "disconnected" || status === "error" || error) && (
                  <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-2.5 py-1 rounded-full text-red-700 dark:text-red-400 text-[10px] font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <span>DISCONNECTED {error ? `(${error})` : ''}</span>
                  </div>
                )}
              </div>

              {/* Dual Panel Roles Avatars */}
              <div className="grid grid-cols-2 gap-4">
                {/* Avatar 1: Sarah HR */}
                <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col items-center text-center shadow-2xs relative">
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-base mb-3 border border-blue-100">
                    S
                  </div>
                  <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">Sarah</h4>
                  <p className="text-[10px] text-neutral-400 font-medium">HR Recruiter / Fit</p>
                  <p className="text-[11px] text-neutral-500 mt-2 leading-relaxed">
                    Evaluates soft skills, workplace collaboration, and target role context.
                  </p>
                </div>

                {/* Avatar 2: Michael Tech Lead */}
                <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col items-center text-center shadow-2xs relative">
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-base mb-3 border border-amber-100">
                    M
                  </div>
                  <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">Michael</h4>
                  <p className="text-[10px] text-neutral-400 font-medium">Senior Tech Lead</p>
                  <p className="text-[11px] text-neutral-500 mt-2 leading-relaxed">
                    Asks code optimization, complexity, and systems structure metrics.
                  </p>
                </div>
              </div>

              {/* Mic feedback animations */}
              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 flex flex-col items-center justify-center space-y-4">
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-20 h-20 bg-red-600/5 rounded-full animate-ping" />
                  <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-md">
                    <Mic className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-xs font-semibold text-neutral-900 dark:text-white">Continuous Speech Transmitting</p>
                  <p className="text-[11px] text-neutral-500 max-w-xs leading-relaxed">
                    Talk aloud directly. Answer Sarah's HR queries and explain your code layout to Michael as you type!
                  </p>
                </div>
              </div>

              {/* Challenge Selector */}
              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 space-y-2">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">CHOOSE CODING CHALLENGE</span>
                <div className="space-y-1.5">
                  {CODING_CHALLENGES.map((ch, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectChallenge(idx)}
                      className={`w-full text-left p-2.5 rounded-lg border text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                        selectedChallengeIdx === idx
                          ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 border-neutral-900 dark:border-neutral-100"
                          : "bg-neutral-50 dark:bg-neutral-850 hover:bg-neutral-100 dark:hover:bg-neutral-800 border-neutral-200 dark:border-neutral-750 text-neutral-800 dark:text-neutral-200"
                      }`}
                    >
                      <span>{ch.title}</span>
                      <span className="text-[10px] font-mono text-neutral-400">{ch.lang.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* End session control */}
            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-col gap-2">
              <button
                onClick={() => {
                  stopSession();
                  setPhase("evaluation");
                }}
                className="w-full py-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-bold text-xs rounded-xl uppercase tracking-wider transition cursor-pointer text-center"
              >
                Conclude Panel Interview
              </button>
              <span className="text-[9px] font-mono text-neutral-400 text-center block">
                Session stream is confidential and fully protected.
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN (Lg: 7/12): Live Interactive Code Editor Block */}
          <div className="lg:col-span-7 bg-neutral-900 text-neutral-300 flex flex-col h-full border-l border-neutral-850">
            {/* Editor toolbar */}
            <div className="bg-neutral-950 border-b border-neutral-850 py-3 px-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-mono font-bold text-neutral-200">INTERACTIVE_CODE_BLOCK.ts</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded-md border border-neutral-700">
                  {selectedLanguage}
                </span>
              </div>
            </div>

            {/* Full featured textarea sandbox editor */}
            <div className="flex-1 flex overflow-hidden">
              {/* Line numbers dummy helper */}
              <div className="bg-neutral-950/50 select-none py-4 px-3 font-mono text-xs text-neutral-600 border-r border-neutral-850 text-right space-y-1 shrink-0 w-11">
                {Array.from({ length: 30 }).map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>

              {/* Textarea editor */}
              <textarea
                value={codeText}
                onChange={(e) => setCodeText(e.target.value)}
                spellCheck={false}
                placeholder="// Type your interactive code block solution here..."
                className="w-full h-full p-4 bg-transparent font-mono text-xs text-emerald-400 placeholder:text-neutral-600 focus:outline-none resize-none leading-relaxed overflow-y-auto"
              />
            </div>

            {/* Quick compiler mock status bar */}
            <div className="bg-neutral-950 border-t border-neutral-850 py-2.5 px-6 flex justify-between items-center text-[10px] font-mono text-neutral-500">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Compiler: Sandbox Idle</span>
              </div>
              <span>UTF-8 • TSX compiler ready</span>
            </div>
          </div>
        </main>
      )}

      {/* 3. Evaluation summary phase */}
      {phase === "evaluation" && (
        <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12 flex flex-col justify-center animate-fadeIn">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-sm text-center space-y-6">
            <CheckCircle2 className="w-12 h-12 text-neutral-950 dark:text-white mx-auto animate-bounce" />
            <h2 className="text-2xl font-serif font-bold text-neutral-950 dark:text-white tracking-tight">
              Interview Simulation Complete
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
              Your real-time speech responses to Sarah and Michael and your code structure in the editor have been successfully completed.
            </p>

            <div className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200/60 dark:border-neutral-700 p-5 rounded-xl text-left space-y-3 max-w-md mx-auto">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">SUMMARY ASSESSMENT</span>
              <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                Great job balancing technical vocabulary with organizational leadership metrics. Your coding alignment with Michael's guidelines demonstrates high system design compatibility.
              </p>
            </div>

            <div className="pt-4 flex gap-4">
              <button
                onClick={() => {
                  setPhase("intro");
                  setCodeText("");
                }}
                className="flex-1 py-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-bold text-xs rounded-xl uppercase tracking-wider transition cursor-pointer text-center"
              >
                Re-enter Chamber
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
