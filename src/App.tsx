/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Onboarding from "./components/Onboarding";
import Dashboard from "./components/Dashboard";
import PresentationModule from "./components/PresentationModule";
import InterviewModule from "./components/InterviewModule";
import ChatModule from "./components/ChatModule";
import { User, ActiveModule } from "./types";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeModule, setActiveModule] = useState<ActiveModule>("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // On initial mount, restore session and theme if any
  useEffect(() => {
    const stored = localStorage.getItem("vocalise_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to restore user session:", e);
      }
    }

    const savedTheme = localStorage.getItem("vocalise_theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }
  }, []);

  // Sync theme with document class list
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("vocalise_theme", nextTheme);
  };

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    setActiveModule("dashboard");
    localStorage.setItem("vocalise_user", JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    setActiveModule("dashboard");
    localStorage.removeItem("vocalise_user");
  };

  const content = !user ? (
    <AnimatePresence mode="wait">
      <Onboarding onComplete={handleLogin} />
    </AnimatePresence>
  ) : (
    <AnimatePresence mode="wait">
      {activeModule === "dashboard" && (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Dashboard
            user={user}
            onSelectModule={setActiveModule}
            onLogout={handleLogout}
          />
        </motion.div>
      )}

      {activeModule === "presentation" && (
        <motion.div
          key="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <PresentationModule
            user={user}
            onBackToDashboard={() => setActiveModule("dashboard")}
          />
        </motion.div>
      )}

      {activeModule === "interview" && (
        <motion.div
          key="interview"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <InterviewModule
            user={user}
            onBackToDashboard={() => setActiveModule("dashboard")}
          />
        </motion.div>
      )}

      {activeModule === "chat" && (
        <motion.div
          key="chat"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <ChatModule
            user={user}
            onBackToDashboard={() => setActiveModule("dashboard")}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-sans antialiased selection:bg-neutral-900 dark:selection:bg-neutral-100 selection:text-white dark:selection:text-neutral-900 transition-colors duration-200">
      {content}

      {/* Floating Light/Night Mode Toggle */}
      <button
        onClick={toggleTheme}
        className="fixed bottom-6 right-6 p-3 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 rounded-full shadow-lg hover:scale-105 transition-all z-50 cursor-pointer border border-neutral-200 dark:border-neutral-800 flex items-center justify-center"
        title={theme === "light" ? "Switch to Night Mode" : "Switch to Light Mode"}
      >
        {theme === "light" ? (
          <svg className="w-5 h-5 text-neutral-800" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"/>
          </svg>
        ) : (
          <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M14 12a2 2 0 11-4 0 2 2 0 014 0z"/>
          </svg>
        )}
      </button>
    </div>
  );
}
