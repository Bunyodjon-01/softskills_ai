import React, { useState, useEffect } from "react";
import { User, PresentationTopic } from "../types";
import { ArrowLeft, Play, Pause, Sparkles, Mic, CheckCircle2, Clock, ListChecks, ChevronRight, ChevronLeft, ShieldAlert, Wifi, MessageSquareCode } from "lucide-react";
import { useGeminiLive } from "../hooks/useGeminiLive";
import AdTransition from "./AdTransition";

interface PresentationModuleProps {
  user: User;
  onBackToDashboard: () => void;
}

function getFallbackTopic(role: string): PresentationTopic {
  const normRole = (role || "").toLowerCase();
  
  if (normRole.includes("marketing") || normRole.includes("sales") || normRole.includes("growth")) {
    return {
      topic: "Scaling Q4 Performance Marketing & Direct Acquisition",
      description: "Presenting a proposed budget allocation and experimental roadmap for direct performance acquisition across Paid Search, Social, and Influencer marketing channels to executive stakeholders.",
      keywords: ["Attribution-Modeling", "LTV-to-CAC", "Funnel-Efficiency", "Incremental-ROAS"],
      slides: [
        {
          slideTitle: "Q3 Performance Audit",
          bullets: [
            "Identified search saturation in tier-1 markets with 15% CPC increase.",
            "Strong organic growth offset by high attribution leakage on standard funnel paths.",
            "Direct-to-consumer acquisition CAC stabilized near $42 target boundary."
          ]
        },
        {
          slideTitle: "Proposed Budget Strategy",
          bullets: [
            "Reallocate 25% of underperforming legacy display network spend to mid-funnel content.",
            "Launch incremental attribution-model audit to refine multi-touch conversion points.",
            "Scale dynamic creative asset testing utilizing modern visual rendering."
          ]
        },
        {
          slideTitle: "Experimental Velocity",
          bullets: [
            "Test three influencer co-branding campaigns in secondary demographics.",
            "Introduce conversational conversion hooks to reduce shopping cart dropout.",
            "Establish direct real-time analytics stream with executive dashboards."
          ]
        }
      ],
      questions: [
        "How will you guarantee attribution integrity under third-party tracking updates?",
        "What is the projected timeline for influencer onboarding and campaign liftoff?",
        "If the CPC increase persists in Search, which backup acquisition channel will you scale?"
      ]
    };
  }

  return {
    topic: "Proposing a Microservices Migration Strategy to Stakeholders",
    description: "Proposing a phased architectural transition from our legacy monolithic codebase to microservices to support increased team velocity, scalability, and robust continuous deployment pipelines.",
    keywords: ["Domain-Driven-Design", "Strangler-Pattern", "Eventual-Consistency", "Fault-Tolerance"],
    slides: [
      {
        slideTitle: "Monolithic Bottlenecks",
        bullets: [
          "Single point of database lock contention during high-traffic checkout cycles.",
          "Tight coordination requirements between product teams slowing sprint releases.",
          "Long continuous integration build cycles impacting rapid deployment capabilities."
        ]
      },
      {
        slideTitle: "Proposed Architectural Vision",
        bullets: [
          "Establish high-performance API Gateways for request rate-limiting and routing.",
          "Decouple monolith into modular domain-driven microservices.",
          "Introduce lightweight, reliable event bus for asynchronous communication."
        ]
      },
      {
        slideTitle: "Migration & Rollout Plan",
        bullets: [
          "Adopt the Strangler Fig pattern to migrate isolated reads first.",
          "Deploy containerized workloads to autoscaling environments.",
          "Set up end-to-end distributed tracing for real-time observability."
        ]
      }
    ],
    questions: [
      "How do you plan to handle distributed data consistency and transaction rollbacks?",
      "What is the expected infrastructure and cloud hosting cost difference during the hybrid phase?",
      "How will developers diagnose system dependency lag when debugging across multiple services?"
    ]
  };
}

export default function PresentationModule({ user, onBackToDashboard }: PresentationModuleProps) {
  const [phase, setPhase] = useState<"intro" | "prep" | "speak" | "qa" | "analyzing" | "evaluation">("intro");
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState<PresentationTopic | null>(null);
  const [notes, setNotes] = useState("");
  const [prepTimeLeft, setPrepTimeLeft] = useState(120); // default 120s (2 min)
  const [selectedTimeOption, setSelectedTimeOption] = useState<"2" | "5" | "7" | "custom">("2");
  const [customTimeInput, setCustomTimeInput] = useState("3"); // default 3 min if custom selected
  const [prepActive, setPrepActive] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [currentQaIndex, setCurrentQaIndex] = useState(0);
  const [genError, setGenError] = useState<string | null>(null);

  const {
    isActive,
    status,
    error,
    startSession,
    stopSession,
  } = useGeminiLive();

  // Generate customized topic
  const generateNewTopic = async () => {
    setLoading(true);
    setGenError(null);
    try {
      // Calculate preparation duration
      let durationSeconds = 120;
      if (selectedTimeOption === "5") {
        durationSeconds = 300;
      } else if (selectedTimeOption === "7") {
        durationSeconds = 420;
      } else if (selectedTimeOption === "custom") {
        const parsed = parseInt(customTimeInput, 10);
        if (!isNaN(parsed) && parsed > 0) {
          const clamped = Math.min(parsed, 10); // cap at 10 min max
          durationSeconds = clamped * 60;
        }
      }

      const res = await fetch("/api/presentation/generate-topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: user.role }),
      });
      const data = await res.json();
      
      if (data.error || !data.topic) {
        console.warn("AI generation failed or returned error. Loading custom backup offline scenario.");
        const fallback = getFallbackTopic(user.role);
        setTopic(fallback);
        setGenError("The AI model is currently under high demand. A professional offline scenario has been pre-configured and loaded for you.");
        setPhase("prep");
        setPrepTimeLeft(durationSeconds);
        setPrepActive(true);
        setCurrentSlideIndex(0);
        setCurrentQaIndex(0);
        
        if (fallback.slides && fallback.slides.length > 0) {
          const formattedNotes = fallback.slides
            .map((s: any, idx: number) => `Slide ${idx + 1}: ${s.slideTitle}\n${s.bullets.map((b: string) => `• ${b}`).join("\n")}`)
            .join("\n\n");
          setNotes(formattedNotes);
        } else {
          setNotes("");
        }
        return;
      }

      setTopic(data);
      setPhase("prep");
      setPrepTimeLeft(durationSeconds);
      setPrepActive(true);
      setCurrentSlideIndex(0);
      setCurrentQaIndex(0);

      // Pre-populate notes from AI-generated slides so the user has quick notes ready!
      if (data.slides && data.slides.length > 0) {
        const formattedNotes = data.slides
          .map((s: any, idx: number) => `Slide ${idx + 1}: ${s.slideTitle}\n${s.bullets.map((b: string) => `• ${b}`).join("\n")}`)
          .join("\n\n");
        setNotes(formattedNotes);
      } else {
        setNotes("");
      }
    } catch (err: any) {
      console.error(err);
      // Catch network or fetch errors as well
      const fallback = getFallbackTopic(user.role);
      setTopic(fallback);
      setGenError(`Failed to reach AI. loaded pre-configured backup scenario: ${err.message || err}`);
      setPhase("prep");
      setPrepActive(true);
      setCurrentSlideIndex(0);
      setCurrentQaIndex(0);
      if (fallback.slides && fallback.slides.length > 0) {
        const formattedNotes = fallback.slides
          .map((s: any, idx: number) => `Slide ${idx + 1}: ${s.slideTitle}\n${s.bullets.map((b: string) => `• ${b}`).join("\n")}`)
          .join("\n\n");
        setNotes(formattedNotes);
      }
    } finally {
      setLoading(false);
    }
  };

  // Preparation Timer effect
  useEffect(() => {
    let timer: any;
    if (prepActive && prepTimeLeft > 0 && phase === "prep") {
      timer = setInterval(() => {
        setPrepTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setPhase("speak");
            startSession("presentation", topic?.topic || "", user.role);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [prepActive, prepTimeLeft, phase, topic]);

  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div id="presentation-module-root" className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col transition-colors duration-200">
      {/* Header */}
      <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 py-4 px-8 flex justify-between items-center shrink-0">
        <button
          onClick={() => {
            stopSession();
            onBackToDashboard();
          }}
          className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white font-medium transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-neutral-900 dark:bg-neutral-100" />
          <span className="text-xs font-mono font-bold tracking-wider text-neutral-900 dark:text-neutral-100 uppercase">
            Presentation Trainer
          </span>
        </div>
      </header>

      {/* Intro Phase */}
      {phase === "intro" && (
        <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12 flex flex-col justify-center">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-sm">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 mb-6">
              <Sparkles className="w-5 h-5" />
            </div>

            <h2 className="text-2xl font-serif text-neutral-950 dark:text-white tracking-tight font-medium mb-3">
              Elite Presentation & Q&A Board
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mb-6">
              Generate a custom presentation scenario designed for your target industry of <strong className="text-neutral-800 dark:text-neutral-200">{user.role}</strong>. AI-generated slides with quick notes will populate your deck so you have full guides ready.
            </p>

            {/* Preparation Timer Option Selection */}
            <div className="mb-6 p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-xl border border-neutral-200 dark:border-neutral-800">
              <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-3">
                Select Preparation Time Option
              </label>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {(["2", "5", "7", "custom"] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSelectedTimeOption(opt)}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border transition cursor-pointer text-center ${
                      selectedTimeOption === opt
                        ? "bg-neutral-900 dark:bg-neutral-100 border-neutral-900 dark:border-neutral-100 text-white dark:text-neutral-950"
                        : "bg-white dark:bg-neutral-850 border-neutral-200 dark:border-neutral-750 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    }`}
                  >
                    {opt === "custom" ? "Custom" : `${opt} Min`}
                  </button>
                ))}
              </div>

              {selectedTimeOption === "custom" && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">Minutes (max 10 min):</span>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={customTimeInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "" || (parseInt(val) >= 1 && parseInt(val) <= 10)) {
                        setCustomTimeInput(val);
                      }
                    }}
                    className="w-16 px-2.5 py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-lg text-xs font-mono text-center focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 dark:focus:ring-white dark:focus:border-white"
                  />
                </div>
              )}
            </div>

            <div className="space-y-4 border-t border-b border-neutral-100 dark:border-neutral-800 py-6 mb-8">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 flex items-center justify-center text-xs font-bold mt-0.5 shrink-0">1</div>
                <div>
                  <h4 className="text-xs font-semibold uppercase text-neutral-800 dark:text-neutral-200 tracking-wider">Step 1: Custom Slide Prep</h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">Review pre-populated quick notes generated specifically for you on the presentation topic.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 flex items-center justify-center text-xs font-bold mt-0.5 shrink-0">2</div>
                <div>
                  <h4 className="text-xs font-semibold uppercase text-neutral-800 dark:text-neutral-200 tracking-wider">Step 2: Simple White Presentation</h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">Present on a beautiful distraction-free virtual whiteboard. Click next/prev to present from pre-populated notes.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 flex items-center justify-center text-xs font-bold mt-0.5 shrink-0">3</div>
                <div>
                  <h4 className="text-xs font-semibold uppercase text-neutral-800 dark:text-neutral-200 tracking-wider">Step 3: Multi-Question Stakeholder Grill</h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">Conclude your slides and tackle 2 or 3 follow-up stakeholder questions directly from the AI audience panel.</p>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl text-xs flex items-center gap-2 mb-6">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {genError && (
              <div className="p-4 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-400 rounded-xl text-xs flex items-center gap-2 mb-6">
                <ShieldAlert className="w-4 h-4 shrink-0 text-amber-500" />
                <span>{genError}</span>
              </div>
            )}

            <button
              id="btn-start-presentation"
              onClick={generateNewTopic}
              disabled={loading}
              className="w-full py-3.5 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-medium text-sm rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer font-semibold"
            >
              {loading ? "Generating Track Topic..." : "Begin Topic Generation"}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </main>
      )}

      {/* Prep Phase */}
      {phase === "prep" && topic && (
        <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Prompt Left */}
          <div className="md:col-span-3 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-7 flex flex-col justify-between shadow-xs">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 text-[9px] font-mono tracking-widest px-2.5 py-1 rounded-md uppercase font-bold">
                  ACTIVE CHALLENGE
                </span>
                <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs font-mono font-medium">Prep Phase</span>
                </div>
              </div>

              <h3 className="text-xl font-serif font-semibold text-neutral-950 dark:text-white leading-tight">
                {topic.topic}
              </h3>

              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                {topic.description}
              </p>

              {/* Buzzwords section */}
              <div className="pt-2">
                <h4 className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-2">
                  Keywords to utilize
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(topic.keywords || []).map((word, idx) => (
                    <span key={idx} className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs px-2.5 py-1 rounded-lg font-mono">
                      #{word}
                    </span>
                  ))}
                </div>
              </div>

              {/* Quick Slide Bullet notes visual helper */}
              <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 mt-4">
                <h4 className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-2">
                  Generated Slide Presentation Structure
                </h4>
                <div className="space-y-2">
                  {topic.slides?.map((slide, sIdx) => (
                    <div key={sIdx} className="p-3 bg-neutral-50 dark:bg-neutral-800 rounded-xl border border-neutral-200/80 dark:border-neutral-700">
                      <div className="text-xs font-semibold text-neutral-900 dark:text-white mb-1">
                        Slide {sIdx + 1}: {slide.slideTitle}
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 space-y-0.5">
                        {slide.bullets.map((bullet, bIdx) => (
                          <div key={bIdx}>• {bullet}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Start Speak Trigger */}
            <div className="pt-6 border-t border-neutral-100 dark:border-neutral-800 mt-6">
              <button
                id="btn-ready-present"
                onClick={async () => {
                  setPhase("speak");
                  await startSession("presentation", topic.topic, user.role);
                }}
                className="w-full py-3.5 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-medium text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer font-bold"
              >
                Go Live on Stage
              </button>
            </div>
          </div>

          {/* Prep Timer & Jot Area Right */}
          <div className="md:col-span-2 flex flex-col gap-4">
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 text-center shadow-xs">
              <div className="text-neutral-400 dark:text-neutral-500 text-[10px] uppercase font-mono tracking-widest mb-1">
                Preparation Time Remaining
              </div>
              <div className="text-4xl font-mono font-bold text-neutral-900 dark:text-white tracking-tight">
                {formatTime(prepTimeLeft)}
              </div>
              <div className="flex items-center justify-center gap-2 mt-3">
                <button
                  onClick={() => setPrepActive(!prepActive)}
                  className="text-xs bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700 text-neutral-855 dark:text-neutral-200 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
                >
                  {prepActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {prepActive ? "Pause Timer" : "Resume Timer"}
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 flex-1 flex flex-col shadow-xs min-h-[220px]">
              <div className="flex items-center gap-2 mb-3">
                <ListChecks className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                  Outline / Bullet Notes
                </span>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Structure your talk here..."
                className="w-full flex-1 p-3 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-xs text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:bg-white dark:focus:bg-neutral-900 transition resize-none leading-relaxed"
              />
            </div>
          </div>
        </main>
      )}

      {/* Presentation Stage: SIMPLE WHITE PRESENTATION LAYOUT */}
      {phase === "speak" && topic && (
        <div className="flex-1 bg-neutral-100 dark:bg-neutral-900 flex flex-col md:flex-row relative">
          {/* Top overlay headers */}
          <div className="absolute top-4 left-6 right-6 flex justify-between items-center z-10">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
              <span className="text-xs font-mono font-bold tracking-wider text-neutral-900 dark:text-neutral-200 uppercase">
                Slide Presentation Live
              </span>
            </div>
            {status === "connecting" && (
              <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 px-2.5 py-1 rounded-full text-amber-700 dark:text-amber-400 text-[10px] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>CONNECTING...</span>
              </div>
            )}
            {status === "connected" && (
              <div className="flex items-center gap-1.5 bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-900 px-2.5 py-1 rounded-full text-green-700 dark:text-green-400 text-[10px] font-mono">
                <Wifi className="w-3 h-3 animate-pulse" />
                <span>LIVE TRANSMITTING</span>
              </div>
            )}
            {(status === "disconnected" || status === "error" || error) && (
              <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 px-2.5 py-1 rounded-full text-red-700 dark:text-red-400 text-[10px] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                <span>DISCONNECTED {error ? `(${error})` : ''}</span>
              </div>
            )}
          </div>

          {/* Simple White Presentation Deck */}
          <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-12">
            <div className="bg-white text-neutral-950 w-full max-w-3xl aspect-[16/10] rounded-xl shadow-lg border border-neutral-200 p-12 flex flex-col justify-between transition-all relative overflow-hidden">
              
              {/* Slide Header */}
              <div className="flex justify-between items-center border-b border-neutral-100 pb-4">
                <span className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase">
                  {topic.topic}
                </span>
                <span className="text-xs font-mono font-medium text-neutral-500">
                  Slide {currentSlideIndex + 1} of {topic.slides?.length || 3}
                </span>
              </div>

              {/* Slide Body: Clean, High Contrast spacing */}
              <div className="my-auto py-4">
                {topic.slides && topic.slides[currentSlideIndex] ? (
                  <div className="space-y-6">
                    <h2 className="text-3xl font-serif font-semibold tracking-tight text-neutral-900 leading-snug">
                      {topic.slides[currentSlideIndex].slideTitle}
                    </h2>
                    <ul className="space-y-3.5 text-neutral-700">
                      {topic.slides[currentSlideIndex].bullets.map((bullet, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5 text-sm leading-relaxed">
                          <span className="text-neutral-900 font-bold mt-1 shrink-0">•</span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="space-y-6 text-center">
                    <h2 className="text-2xl font-serif font-semibold tracking-tight text-neutral-900">
                      {topic.topic}
                    </h2>
                    <p className="text-sm text-neutral-600 italic">
                      "{topic.description}"
                    </p>
                  </div>
                )}
              </div>

              {/* Slide Navigator Controls */}
              <div className="flex justify-between items-center border-t border-neutral-100 pt-4">
                <button
                  disabled={currentSlideIndex === 0}
                  onClick={() => setCurrentSlideIndex(prev => Math.max(0, prev - 1))}
                  className="px-3.5 py-1.5 bg-neutral-150 hover:bg-neutral-250 text-neutral-800 disabled:opacity-30 text-xs font-medium rounded-lg transition flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <div className="flex gap-1.5">
                  {(topic.slides || [1, 2, 3]).map((_, idx) => (
                    <span
                      key={idx}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        currentSlideIndex === idx ? "bg-neutral-900" : "bg-neutral-200"
                      }`}
                    />
                  ))}
                </div>
                <button
                  disabled={currentSlideIndex === (topic.slides?.length || 3) - 1}
                  onClick={() => setCurrentSlideIndex(prev => Math.min((topic.slides?.length || 3) - 1, prev + 1))}
                  className="px-3.5 py-1.5 bg-neutral-150 hover:bg-neutral-250 text-neutral-800 disabled:opacity-30 text-xs font-medium rounded-lg transition flex items-center gap-1 cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Micro visualizer below slide */}
            <div className="mt-6 flex flex-col items-center gap-2">
              <div className="relative flex items-center justify-center">
                <div className="absolute w-12 h-12 bg-red-600/10 rounded-full animate-ping" />
                <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center shadow-md">
                  <Mic className="w-4 h-4" />
                </div>
              </div>
              <div className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400">
                Audience is listening to your presentation. Speak clearly.
              </div>
            </div>
          </div>

          {/* Right ledger: Presenter Notes */}
          <div className="w-full md:w-[350px] bg-white dark:bg-neutral-900 p-6 flex flex-col justify-between shrink-0 border-l border-neutral-200 dark:border-neutral-800">
            <div className="space-y-6 flex-1 flex flex-col overflow-y-auto">
              <div className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl p-4">
                <h4 className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-2">
                  Your Presentation Notes
                </h4>
                {notes ? (
                  <p className="text-xs text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed max-h-[250px] overflow-y-auto">
                    {notes}
                  </p>
                ) : (
                  <span className="text-[11px] italic text-neutral-400">No notes written.</span>
                )}
              </div>

              <div className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl p-4 text-xs space-y-2">
                <h4 className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-1">Buzzwords Tracker</h4>
                <div className="flex flex-wrap gap-1.5">
                  {(topic.keywords || []).map((word, i) => (
                    <span key={i} className="bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 px-2.5 py-1 rounded border border-neutral-200 dark:border-neutral-700 text-[10px] font-mono">
                      #{word}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Q&A Submit Button */}
            <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 mt-4">
              <button
                onClick={() => {
                  // Keep session active for the follow up Q&A panel!
                  setPhase("qa");
                  setCurrentQaIndex(0);
                }}
                className="w-full py-3.5 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 text-xs font-bold rounded-xl tracking-wider uppercase transition cursor-pointer"
              >
                Start Stakeholder Q&A Mode
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stakeholder Q&A Grill Mode */}
      {phase === "qa" && topic && (
        <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12 flex flex-col justify-center">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <span className="bg-red-600 text-white text-[9px] font-mono tracking-widest px-2.5 py-1 rounded-md uppercase font-bold animate-pulse">
                LIVE Q&A PANEL
              </span>
              {status === "connecting" && (
                <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 px-2.5 py-1 rounded-full text-amber-700 dark:text-amber-400 text-[10px] font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span>CONNECTING...</span>
                </div>
              )}
              {status === "connected" && (
                <div className="flex items-center gap-1.5 bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-900 px-2.5 py-1 rounded-full text-green-700 dark:text-green-400 text-[10px] font-mono">
                  <Wifi className="w-3 h-3 animate-pulse" />
                  <span>VOICE STREAM ACTIVE</span>
                </div>
              )}
              {(status === "disconnected" || status === "error" || error) && (
                <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 px-2.5 py-1 rounded-full text-red-700 dark:text-red-400 text-[10px] font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span>DISCONNECTED {error ? `(${error})` : ''}</span>
                </div>
              )}
            </div>

            <h2 className="text-xl font-serif text-neutral-950 dark:text-white font-medium">
              Stakeholder Follow-up Question {currentQaIndex + 1} of {topic.questions?.length || 3}
            </h2>

            {topic.questions && topic.questions[currentQaIndex] ? (
              <div className="p-6 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl">
                <p className="text-sm font-serif font-medium text-neutral-800 dark:text-neutral-200 leading-relaxed italic">
                  "{topic.questions[currentQaIndex]}"
                </p>
              </div>
            ) : (
              <div className="p-6 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl">
                <p className="text-sm text-neutral-500 leading-relaxed italic">
                  "Based on your microservices model, how will you control system dependency lag and balance resource redundancy during core migration?"
                </p>
              </div>
            )}

            <div className="pt-2 flex flex-col items-center gap-3">
              <div className="relative flex items-center justify-center">
                <div className="absolute w-20 h-20 bg-red-600/10 rounded-full animate-ping" />
                <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-md">
                  <Mic className="w-5 h-5 animate-pulse" />
                </div>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono text-center max-w-sm">
                The Q&A panel is listening to your answer. Reply to the question verbally.
              </p>
            </div>

            <div className="pt-6 border-t border-neutral-150 dark:border-neutral-800 flex gap-4">
              {currentQaIndex < (topic.questions?.length || 3) - 1 ? (
                <button
                  onClick={() => {
                    setCurrentQaIndex(prev => prev + 1);
                  }}
                  className="flex-1 py-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-bold text-xs rounded-xl uppercase tracking-wider transition cursor-pointer text-center"
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={() => {
                    stopSession();
                    setPhase("analyzing");
                  }}
                  className="flex-1 py-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-bold text-xs rounded-xl uppercase tracking-wider transition cursor-pointer text-center"
                >
                  Finish Q&A Board Review
                </button>
              )}
            </div>
          </div>
        </main>
      )}

      {/* Speech Architecture Analysis Transition */}
      {phase === "analyzing" && (
        <AdTransition
          onComplete={() => setPhase("evaluation")}
          title="Analyzing Speech Architecture..."
          duration={5}
        />
      )}

      {/* Evaluation Page */}
      {phase === "evaluation" && topic && (
        <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12 flex flex-col justify-center">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-sm text-center space-y-6">
            <CheckCircle2 className="w-12 h-12 text-neutral-950 dark:text-white mx-auto" />
            <h2 className="text-2xl font-serif font-bold text-neutral-950 dark:text-white tracking-tight">
              Presentation Masterclass Completed
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-lg mx-auto">
              You've successfully delivered your pitch, navigated through the slide deck, and handled audience Q&A questions through the live multimodal audio trainer.
            </p>

            <div className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200/60 dark:border-neutral-700/65 p-5 rounded-xl text-left space-y-2 max-w-md mx-auto">
              <h4 className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">TOPIC DEBATED</h4>
              <p className="text-xs font-serif font-medium text-neutral-855 dark:text-neutral-200">
                "{topic.topic}"
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Your verbal pacing, professional cadence, and linguistic correctives were processed in real-time by the Live Gemini panel.
              </p>
            </div>

            <div className="pt-4 flex gap-4">
              <button
                onClick={() => {
                  setPhase("intro");
                  setTopic(null);
                  setNotes("");
                }}
                className="flex-1 py-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-950 font-bold text-xs rounded-xl uppercase tracking-wider transition cursor-pointer text-center"
              >
                Present Another Topic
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
