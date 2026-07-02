import React, { useState } from "react";
import { User } from "../types";
import { Sparkles, Mail, CheckCircle2, User as UserIcon, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

interface OnboardingProps {
  onComplete: (user: User) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<"details" | "verify" | "role">("details");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [role, setRole] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !username || !email) {
      setError("Please fill in all details.");
      return;
    }
    if (!email.toLowerCase().endsWith("@gmail.com") && !email.toLowerCase().includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send code.");

      if (data.demoCode) {
        setDemoCode(data.demoCode);
      }
      setStep("verify");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) {
      setError("Please enter the verification code.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed.");

      setStep("role");
    } catch (err: any) {
      setError(err.message || "Invalid code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteOnboarding = (skipRole: boolean = false) => {
    const finalRole = skipRole || !role ? "Professional" : role;
    onComplete({
      email: email.toLowerCase(),
      name,
      username,
      role: finalRole,
    });
  };

  return (
    <div id="onboarding-root" className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-6 transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 shadow-sm"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 mb-4">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-serif tracking-tight text-neutral-900 dark:text-white font-medium">
            Elevate Your Voice
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1">
            Professional speech, presentation, and interview coaching.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-100 dark:border-red-900 rounded-lg flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-xs text-red-800 dark:text-red-300 leading-relaxed">{error}</p>
          </div>
        )}

        {step === "details" && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full pl-9 pr-4 py-2.5 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 focus:bg-white dark:focus:bg-neutral-900 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-sm text-neutral-400 font-medium select-none">@</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s+/g, "").toLowerCase())}
                  placeholder="sjenkins"
                  className="w-full pl-7 pr-4 py-2.5 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 focus:bg-white dark:focus:bg-neutral-900 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                Gmail Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-neutral-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sarah.jenkins@gmail.com"
                  className="w-full pl-9 pr-4 py-2.5 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 focus:bg-white dark:focus:bg-neutral-900 transition"
                />
              </div>
            </div>

            <button
              id="btn-send-code"
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 font-medium text-sm rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer font-bold"
            >
              {loading ? "Sending..." : "Send Verification Code"}
            </button>
          </form>
        )}

        {step === "verify" && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div className="bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-100 dark:border-neutral-700 rounded-lg p-4 mb-4 text-center">
              <p className="text-xs text-neutral-600 dark:text-neutral-300 font-medium">
                We've simulated a verification email sent to <strong className="text-neutral-900 dark:text-white">{email}</strong>.
              </p>
              {demoCode && (
                <div className="mt-3 inline-flex flex-col items-center gap-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 px-4 py-2 rounded-lg">
                  <span className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-mono font-bold">Your Code</span>
                  <span className="text-lg font-mono font-semibold tracking-widest text-neutral-900 dark:text-white select-all">
                    {demoCode}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                Enter Verification Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full text-center py-3 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg text-lg font-mono tracking-widest text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 focus:bg-white dark:focus:bg-neutral-900 transition"
              />
            </div>

            <button
              id="btn-verify-code"
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 font-medium text-sm rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer font-bold"
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>

            <button
              type="button"
              onClick={() => setStep("details")}
              className="w-full py-2.5 text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition text-center underline"
            >
              Go Back to Edit Email
            </button>
          </form>
        )}

        {step === "role" && (
          <div className="space-y-6">
            <div className="text-center">
              <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto mb-3" />
              <h2 className="text-lg font-serif tracking-tight text-neutral-900 dark:text-white font-medium">
                Email Verified Successfully
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Customize your English speaking exercises to match your career track.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2 font-bold">
                What is your Professional Role? (Optional)
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. IT Engineer, Marketing Lead, Consultant"
                className="w-full px-4 py-2.5 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 focus:bg-white dark:focus:bg-neutral-900 transition"
              />
              <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1.5 leading-relaxed">
                If provided, our AI generates highly tailored interview questions, presentations, and workplace chats.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                id="btn-set-role"
                type="button"
                onClick={() => handleCompleteOnboarding(false)}
                className="w-full py-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 font-medium text-sm rounded-lg transition flex items-center justify-center gap-2 cursor-pointer font-bold"
              >
                Let's Begin
              </button>
              <button
                type="button"
                onClick={() => handleCompleteOnboarding(true)}
                className="w-full py-2.5 bg-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white text-xs font-medium transition cursor-pointer"
              >
                Skip Customization
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
